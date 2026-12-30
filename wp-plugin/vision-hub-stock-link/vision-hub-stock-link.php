<?php
/**
 * Plugin Name: Vision Hub Stock Link
 * Description: Links WooCommerce stock and orders with the team's stock and bookings page. It only changes stock numbers and order status. Deactivate it to stop the link.
 * Version: 1.0.0
 * Requires Plugins: woocommerce
 * Requires PHP: 7.4
 */
if ( ! defined( 'ABSPATH' ) ) exit;

final class VH_Stock_Link {
	const URL   = 'https://visionhubeg.pages.dev/api/wp';
	const KEY   = '__VH_KEY__';
	const SINCE = '2026-12-28 00:00:00'; // orders before the new website went live are left alone
	const HOOK  = 'vh_stock_link_sync';
	private static $dirty = false;

	static function boot() {
		add_filter( 'cron_schedules', function ( $s ) { $s['vh_two_minutes'] = [ 'interval' => 120, 'display' => 'Every 2 minutes' ]; return $s; } );
		add_action( self::HOOK, [ __CLASS__, 'sync' ] );
		add_action( 'init', function () { if ( ! wp_next_scheduled( self::HOOK ) ) wp_schedule_event( time() + 10, 'vh_two_minutes', self::HOOK ); } );
		// send new orders and stock changes right away instead of waiting for the next round
		foreach ( [ 'woocommerce_order_status_changed', 'woocommerce_checkout_order_processed', 'woocommerce_reduce_order_stock', 'woocommerce_restore_order_stock' ] as $h )
			add_action( $h, function () { self::soon(); } );
		add_action( 'admin_menu', function () { add_submenu_page( 'woocommerce', 'Stock Link', 'Stock Link', 'manage_woocommerce', 'vh-stock-link', [ __CLASS__, 'page' ] ); } );
		add_action( 'before_woocommerce_init', function () {
			if ( class_exists( '\Automattic\WooCommerce\Utilities\FeaturesUtil' ) ) \Automattic\WooCommerce\Utilities\FeaturesUtil::declare_compatibility( 'custom_order_tables', __FILE__, true );
		} );
	}
	static function soon() {
		if ( self::$dirty || doing_action( self::HOOK ) ) return;
		self::$dirty = true;
		if ( ! wp_next_scheduled( self::HOOK, [ 'now' ] ) ) wp_schedule_single_event( time(), self::HOOK, [ 'now' ] );
	}
	static function stop() { wp_clear_scheduled_hook( self::HOOK ); wp_clear_scheduled_hook( self::HOOK, [ 'now' ] ); delete_option( 'vhsl_lock' ); }

	/** "AN1016- c1 – EN" and "AN1016- c1" are the same glasses in two languages. */
	static function norm( $sku ) { return preg_replace( '/[^a-z0-9]/', '', strtolower( preg_replace( '/[\s\x{2010}-\x{2015}-]+EN\s*$/iu', '', $sku ) ) ); }

	/** Published products and colours that have their own stock number: normalized SKU => [ [id, qty], ... ] */
	static function groups() {
		global $wpdb;
		$rows = $wpdb->get_results( "SELECT p.ID, k.meta_value AS sku, s.meta_value AS qty FROM {$wpdb->posts} p
			JOIN {$wpdb->postmeta} k ON k.post_id = p.ID AND k.meta_key = '_sku' AND k.meta_value <> ''
			JOIN {$wpdb->postmeta} m ON m.post_id = p.ID AND m.meta_key = '_manage_stock' AND m.meta_value = 'yes'
			JOIN {$wpdb->postmeta} s ON s.post_id = p.ID AND s.meta_key = '_stock'
			LEFT JOIN {$wpdb->posts} pp ON pp.ID = p.post_parent
			WHERE p.post_status = 'publish' AND ( p.post_type = 'product' OR ( p.post_type = 'product_variation' AND pp.post_status = 'publish' ) ) ORDER BY p.ID" );
		$g = [];
		foreach ( $rows as $r ) $g[ self::norm( $r->sku ) ][] = [ (int) $r->ID, (int) $r->qty ];
		return $g;
	}
	/** If the two languages differ, the lower number is the safe one. */
	static function level( $list ) { return min( array_column( $list, 1 ) ); }
	static function put( $list, $qty ) {
		foreach ( $list as $x ) { $p = wc_get_product( $x[0] ); if ( $p && (int) $p->get_stock_quantity() !== $qty ) wc_update_product_stock( $p, $qty, 'set' ); }
	}

	static function orders() {
		$out = [];
		foreach ( wc_get_orders( [ 'limit' => 200, 'type' => 'shop_order', 'orderby' => 'date', 'order' => 'DESC', 'date_created' => '>=' . strtotime( self::SINCE ),
			'status' => array_keys( wc_get_order_statuses() ) ] ) as $o ) {
			$reduced = (bool) $o->get_data_store()->get_stock_reduced( $o->get_id() );
			$items   = [];
			foreach ( $o->get_items() as $i ) { $p = $i->get_product(); if ( $p && $p->get_sku() ) $items[] = [ $p->get_sku(), (int) $i->get_quantity() ]; }
			$pay   = $o->get_payment_method_title();
			$out[] = [
				'no'      => (string) $o->get_id(), 'status' => $o->get_status(),
				'state'   => ! $reduced ? 'returned' : ( $o->has_status( 'completed' ) ? 'sold' : 'held' ),
				'kind'    => preg_match( '/تجربة منزلية|try.?on/iu', $pay . ' ' . $o->get_payment_method() ) ? 'try' : 'order',
				'name'    => trim( $o->get_billing_first_name() . ' ' . $o->get_billing_last_name() ),
				'created' => $o->get_date_created() ? $o->get_date_created()->format( 'c' ) : '', 'items' => $items,
			];
		}
		return $out;
	}

	static function run( $c ) {
		if ( $c['type'] === 'order' ) {
			if ( ! in_array( $c['status'], [ 'cancelled', 'completed' ], true ) ) return [ false, 'status not allowed' ];
			$o = wc_get_order( (int) $c['no'] );
			if ( ! $o || $o->get_type() !== 'shop_order' ) return [ false, 'order not found' ];
			if ( $o->has_status( $c['status'] ) ) return [ true, 'already ' . $c['status'] ];
			$ids = [];
			foreach ( $o->get_items() as $i ) if ( $i->get_product() ) $ids[] = self::norm( $i->get_product()->get_sku() );
			$before = array_intersect_key( self::groups(), array_flip( $ids ) );
			$back   = [];
			if ( $c['status'] === 'cancelled' && $o->get_data_store()->get_stock_reduced( $o->get_id() ) )
				foreach ( $o->get_items() as $i ) if ( $i->get_product() ) { $k = self::norm( $i->get_product()->get_sku() ); $back[ $k ] = ( $back[ $k ] ?? 0 ) + (int) $i->get_quantity(); }
			$o->update_status( $c['status'], 'Vision Hub team page: ' );
			// both languages end on the same number, whatever else on the site copies stock between them
			foreach ( $before as $k => $list ) self::put( $list, self::level( $list ) + ( $back[ $k ] ?? 0 ) );
			return [ true, $c['status'] ];
		}
		$g = self::groups();
		if ( empty( $g[ $c['sku'] ] ) ) return [ false, 'SKU not found' ];
		$to = $c['type'] === 'delta' ? self::level( $g[ $c['sku'] ] ) + (int) $c['n'] : (int) $c['n'];
		if ( ! in_array( $c['type'], [ 'delta', 'set' ], true ) || $to > 999 ) return [ false, 'not allowed' ];
		self::put( $g[ $c['sku'] ], max( 0, $to ) );
		return [ $to >= 0, 'stock ' . max( 0, $to ) . ( $to < 0 ? ' (would have been below zero)' : '' ) ];
	}

	static function sync() {
		if ( ! function_exists( 'wc_get_orders' ) ) return;
		// one at a time; a lock left by a crash is ignored after 5 minutes
		$lock = (int) get_option( 'vhsl_lock' );
		if ( $lock && time() - $lock < 300 ) return;
		delete_option( 'vhsl_lock' );
		if ( ! add_option( 'vhsl_lock', time(), '', 'no' ) ) return;
		$quiet = function () { return false; }; // customers get no e-mail for changes made on the team page
		$mails = [ 'customer_completed_order', 'customer_cancelled_order', 'customer_refunded_order' ];
		foreach ( $mails as $m ) add_filter( "woocommerce_email_enabled_$m", $quiet, 99 );
		try {
			for ( $round = 0; $round < 3; $round++ ) {
				$acks  = get_option( 'vhsl_acks', [] );
				$stock = [];
				foreach ( self::groups() as $k => $list ) $stock[] = [ (string) $k, self::level( $list ), count( array_unique( array_column( $list, 1 ) ) ) > 1 ? 1 : 0 ];
				$r = wp_remote_post( self::URL, [ 'timeout' => 20, 'headers' => [ 'Content-Type' => 'application/json', 'Authorization' => 'Bearer ' . self::KEY ],
					'body' => wp_json_encode( [ 'acks' => $acks, 'orders' => self::orders(), 'stock' => $stock ] ) ] );
				$code = is_wp_error( $r ) ? $r->get_error_message() : wp_remote_retrieve_response_code( $r );
				update_option( 'vhsl_last', [ 'at' => time(), 'result' => $code, 'products' => count( $stock ) ], false );
				if ( $code !== 200 ) break;
				update_option( 'vhsl_acks', [], false );
				$body = json_decode( wp_remote_retrieve_body( $r ), true );
				$todo = is_array( $body['commands'] ?? null ) ? $body['commands'] : [];
				if ( ! $todo ) break;
				$acks = [];
				foreach ( $todo as $c ) {
					$id = (int) $c['id']; $done = get_option( 'vhsl_done', [] );
					if ( in_array( $id, $done, true ) ) $res = [ false, 'interrupted earlier, not repeated' ];
					else {
						$done[] = $id; update_option( 'vhsl_done', array_slice( $done, -500 ), false ); // marked first, so nothing is ever applied twice
						try { $res = self::run( $c ); } catch ( \Throwable $e ) { $res = [ false, $e->getMessage() ]; }
					}
					$acks[] = [ 'id' => $id, 'ok' => $res[0], 'note' => $res[1] ];
					update_option( 'vhsl_acks', $acks, false );
				}
			}
		} finally {
			foreach ( $mails as $m ) remove_filter( "woocommerce_email_enabled_$m", $quiet, 99 );
			delete_option( 'vhsl_lock' );
		}
	}

	static function page() {
		if ( isset( $_POST['vhsl_now'] ) && check_admin_referer( 'vhsl_now' ) && current_user_can( 'manage_woocommerce' ) ) self::sync();
		$l = get_option( 'vhsl_last' ); $ok = $l && $l['result'] === 200;
		echo '<div class="wrap"><h1>Vision Hub Stock Link</h1><p style="font-size:15px">' . ( $l ? ( $ok ? '✅ Connected' : '❌ Not connected: ' . esc_html( (string) $l['result'] ) ) . ' · ' . esc_html( wp_date( 'Y-m-d H:i', $l['at'] ) ) . ' · ' . (int) $l['products'] . ' colours' : 'Not synced yet' ) . '</p><form method="post">';
		wp_nonce_field( 'vhsl_now' );
		echo '<button class="button button-primary" name="vhsl_now" value="1">Sync now</button></form></div>';
	}
}
VH_Stock_Link::boot();
register_deactivation_hook( __FILE__, [ 'VH_Stock_Link', 'stop' ] );
