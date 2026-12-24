/* ============================================================
   Web stock: how many pieces are left of every colour.
   Source: مخزن ويب.xlsx, minus website orders 2146, 2150 and VH-WKGJBG (updated 24 Dec 2026).
   Also minus pieces held for home try-on: VH-XKXEWA and VH-0ZPPNT (5 each). Add back what the customer returns.
   1 = last piece: it can be bought but not booked for home try-on.
   Change a number here when stock changes. 0 = the colour shows as sold out.
   A customer can never order more than the number written here.
   ============================================================ */
window.STOCK = {
  "es-3709|c2": 1,                // ES 3709 C2 · barcode 5335
  "es-3709|c1": 1,                // ES 3709 C1 · barcode 5334
  "es-3709|c3": 5,                // ES 3709 C3 · barcode 5487
  "es-3707|c3": 2,                // ES 3707 C3 · barcode 5337
  "es-3707|c1": 2,                // ES 3707 C1 · barcode 5336
  "es-3707|c2": 5,                // ES 3707 C2 · barcode 5474
  "es-3706|c3": 4,                // ES 3706 C3 · barcode 5476
  "es-3706|c1": 4,                // ES 3706 C1 · barcode 5475
  "es-3703|c2": 1,                // ES 3703 C2 · barcode 5333
  "es-3703|c1": 2,                // ES 3703 C1 · barcode 5332
  "es-3702|c4": 2,                // ES 3702 C4 · barcode 5340
  "es-3608|c3": 1,                // ES 3608 C3 · barcode 5361
  "es-3608|c1": 1,                // ES 3608 C1 · barcode 5360
  "es-3606|c3": 1,                // ES 3606 C3 · barcode 5365
  "es-3604|c3": 1,                // ES 3604 C3 · barcode 5367
  "es-3604|c1": 2,                // ES 3604 C1 · barcode 5366
  "es-3602|c2": 1,                // ES 3602 C2 · barcode 5363
  "es-3602|c1": 1,                // ES 3602 C1 · barcode 5362
  "es-3602|c3": 2,                // ES 3602 C3 · barcode 5364
  "es-3404|c3": 1,                // ES 3404 C3 · barcode 5347
  "es-3404|c4": 2,                // ES 3404 C4 · barcode 5348
  "es-3403|c2": 1,                // ES 3403 C2 · barcode 5479
  "es-3403|c3": 1,                // ES 3403 C3 · barcode 5349
  "es-3402|c1": 1,                // ES 3402 C1 · barcode 5345
  "es-3401|c4": 2,                // ES 3401 C4 · barcode 5342
  "es-3304|c1": 2,                // ES 3304 C1 · barcode 5369
  "es-3303|c4": 2,                // ES 3303 C4 · barcode 5351
  "es-3301|c4": 5,                // ES 3301 C4 · barcode 5480
  "es-3301|c1": 2,                // ES 3301 C1 · barcode 5457
  "es-2901|c3": 5,                // ES 2901 C3 · barcode 5481
  "es-2803|c1": 2,                // ES 2803 C1 · barcode 5355
  "es-2802|c1": 2,                // ES 2802 C1 · barcode 5387
  "es-2801|c4": 2,                // ES 2801 C4 · barcode 5354
  "es-2801|c1": 2,                // ES 2801 C1 · barcode 5352
  "es-2706|c4": 1,                // ES 2706 C4 · barcode 5371
  "es-2706|c1": 1,                // ES 2706 C1 · barcode 5370
  "es-2706|c3": 4,                // ES 2706 C3 · barcode 5482
  "es-2704|c4": 2,                // ES 2704 C4 · barcode 5373
  "es-2704|c1": 2,                // ES 2704 C1 · barcode 5372
  "es-2702|c1": 2,                // ES 2702 C1 · barcode 5375
  "es-2506|c3": 2,                // ES 2506 C3 · barcode 5344
  "es-2505|c2": 5,                // ES 2505 C2 · barcode 5471
  "es-2505|c4": 2,                // ES 2505 C4 · barcode 5326
  "es-2504|c4": 1,                // ES 2504 C4 · barcode 5330
  "es-3d-10145|C2": 6,            // ES-3D 10145 C2 · barcode 5315
  "es-3d-10145|C1": 6,            // ES-3D 10145 C1 · barcode 5314
  "es-3d-10145|C5": 6,            // ES-3D 10145 C5 · barcode 5316
  "es-3d-9012|C4": 6,             // ES-3D 9012 C4 · barcode 5311
  "es-3d-9012|C1": 6,             // ES-3D 9012 C1 · barcode 5312
  "es-3d-9012|C5": 6,             // ES-3D 9012 C5 · barcode 5313
  "es-3d-10258|C1": 6,            // ES-3D 10258 C1 · barcode 5308
  "es-3d-10051|C5": 6,            // ES-3D 10051 C5 · barcode 5307
  "es-3d-10051|C1": 6,            // ES-3D 10051 C1 · barcode 5305
  "es-3d-10051|C4": 6,            // ES-3D 10051 C4 · barcode 5306
  "es-3d-10188|C4": 6,            // ES-3D 10188 C4 · barcode 5291
  "es-3d-10188|C1": 6,            // ES-3D 10188 C1 · barcode 5290
  "es-3d-10188|C3": 6,            // ES-3D 10188 C3 · barcode 5292
  "es-3d-2201|C5": 6,             // ES-3D 2201 C5 · barcode 5288
  "es-3d-10175|C3": 5,            // ES-3D 10175 C3 · barcode 5287
  "es-3d-10175|C4": 6,            // ES-3D 10175 C4 · barcode 5286
  "es-3d-4378|C4": 6,             // ES-3D 4378 C4 · barcode 5285
  "es-3d-4378|C1": 6,             // ES-3D 4378 C1 · barcode 5283
  "es-3d-6005|C4": 6,             // ES-3D 6005 C4 · barcode 5280
  "es-3d-6005|C2": 6,             // ES-3D 6005 C2 · barcode 5282
  "es-3d-6005|C3": 6,             // ES-3D 6005 C3 · barcode 5281
  "es-3d-23sa050|C1": 4,          // ES-3D 23SA050 C1 · barcode 5279
  "es-3d-23sa052|C1": 0,          // ES-3D 23SA052 C1 · barcode 5301 · marked sold out (sheet says 6)
  "es-3d-5345|C3": 6,             // ES-3D 5345 C3 · barcode 5275
  "es-3d-5345|C1": 5,             // ES-3D 5345 C1 · barcode 5274
  "es-3d-10046|C2": 6,            // ES-3D 10046 C2 · barcode 5273
  "es-3d-10046|C1": 6,            // ES-3D 10046 C1 · barcode 5272
  "es-3d-10139|C1": 6,            // ES-3D 10139 C1 · barcode 5268
  "es-3d-10139|C4": 0,            // ES-3D 10139 C4 · barcode 5269 · marked sold out (sheet says 6)
  "es-3d-6105|C2": 6,             // ES-3D 6105 C2 · barcode 5265
  "es-3d-6105|C4": 6,             // ES-3D 6105 C4 · barcode 5267
  "es-3d-6105|C5": 6,             // ES-3D 6105 C5 · barcode 5266
  "es-3d-6006|C1": 6,             // ES-3D 6006 C1 · barcode 5264
  "es-3d-4379|C1": 6,             // ES-3D 4379 C1 · barcode 5263
  "es-3d-10346|C1": 6,            // ES-3D 10346 C1 · barcode 5262
  "es-3d-4487|C2": 6,             // ES-3D 4487 C2 · barcode 5245
  "es-3d-4487|C3": 6,             // ES-3D 4487 C3 · barcode 5260
  "es-3d-9010|C3": 6,             // ES-3D 9010 C3 · barcode 5258
  "es-3d-10137|C4": 6,            // ES-3D 10137 C4 · barcode 5257
  "es-3d-7151|C1": 5,             // ES-3D 7151 C1 · barcode 5252
  "es-3d-10038|C5": 6,            // ES-3D 10038 C5 · barcode 5251
  "es-3d-10149|C2": 6,            // ES-3D 10149 C2 · barcode 5250
  "es-3d-10176|C3": 6,            // ES-3D 10176 C3 · barcode 5247
  "es-3d-10154|C5": 6,            // ES-3D 10154 C5 · barcode 5246
  "es-3d-10153|C1": 6,            // ES-3D 10153 C1 · barcode 5242
  "es-3d-10024|C1": 6,            // ES-3D 10024 C1 · barcode 5241
  "as-40051|c7": 5,               // AS 40051 C7 · barcode 5562
  "as-40051|c9": 5,               // AS 40051 C9 · barcode 5560
  "as-1542|c4": 5,                // AS 1542 C4 · barcode 5556
  "as-1542|c1": 5,                // AS 1542 C1 · barcode 5555
  "as-6807|c2": 5,                // AS 6807 C2 · barcode 5554
  "as-1506|c2": 4,                // AS 1506 C2 · barcode 5551
  "as-9010|c1": 4,                // AS 9010 C1 · barcode 5550
  "as-5200|c3": 5,                // AS 5200 C3 · barcode 5549
  "as-2502|c1": 4,                // AS 2502 C1 · barcode 5548
  "as-9009|c1": 1,                // AS 9009 C1 · barcode 5359
  "an3288|C1": 5,                 // AN3288 C1 · barcode 5545
  "an13459|C3": 4,                // AN13459 C3 · barcode 5543
  "an13451|C8": 5,                // AN13451 C8 · barcode 5542
  "an6104|B1": 4,                 // AN6104 B1 · barcode 5541
  "an2434|C03": 5,                // AN2434 C03 · barcode 5539
  "an2287|C1": 2,                 // AN2287 C1 · barcode 5538
  "an18004|C3": 5,                // AN18004 C3 · barcode 5536
  "an5972|C1": 5,                 // AN5972 C1 · barcode 5535
  "an2364|C6": 5,                 // AN2364 C6 · barcode 5534
  "an8012|C4": 5,                 // AN8012 C4 · barcode 5533
  "an2007|c3": 1,                 // AN2007 C3 · barcode 5450
  "an2007|c1": 2,                 // AN2007 C1 · barcode 5451
  "an2007|c2": 1,                 // AN2007 C2 · barcode 5449
  "an2007|c4": 2,                 // AN2007 C4 · barcode 5452
  "an2002|B1": 1,                 // AN2002 B1 · barcode 5436
  "an2002|M1": 2,                 // AN2002 M1 · barcode 5434
  "an2002|A1": 1,                 // AN2002 A1 · barcode 5435
  "an2002-c5|c5": 5,              // AN2002 C5 · barcode 5520
  "an1067|C1": 1,                 // AN1067 C1 · barcode 5432
  "an1067|M1": 2,                 // AN1067 M1 · barcode 5431
  "an1067|A3": 2,                 // AN1067 A3 · barcode 5433
  "an1067|A4": 1,                 // AN1067 A4 · barcode 5430
  "an2008|c2": 2,                 // AN2008 C2 · barcode 5408
  "an2008|c1": 2,                 // AN2008 C1 · barcode 5409
  "an2008|c4": 2,                 // AN2008 C4 · barcode 5407
  "an2008|c5": 2,                 // AN2008 C5 · barcode 5410
  "an1041|b1": 5,                 // AN1041 B1 · barcode 5500
  "an1041|A2": 2,                 // AN1041 A2 · barcode 5401
  "an1017|c2": 2,                 // AN1017 C2 · barcode 5397
  "an1017|A1": 1,                 // AN1017 A1 · barcode 5388
  "an2003|c4": 2,                 // AN2003 C4 · barcode 5395
  "an2003|c1": 2,                 // AN2003 C1 · barcode 5394
  "an2003|c2": 2,                 // AN2003 C2 · barcode 5393
  "an2001|c3": 1,                 // AN2001 C3 · barcode 5392
  "an2001|c2": 1,                 // AN2001 C2 · barcode 5390
  "an2001|c4": 2,                 // AN2001 C4 · barcode 5389
  "an2001|c5": 2,                 // AN2001 C5 · barcode 5493
  "sa815|C1": 5,                  // SA815 C1 · barcode 5523
  "sa302|C4": 5,                  // SA302 C4 · barcode 5522
  "sa302|C2": 5,                  // SA302 C2 · barcode 5526
  "sa303|C2": 5,                  // SA303 C2 · barcode 5531
  "sa8202|C3": 4,                 // SA8202 C3 · barcode 5530
  "sa308|C3": 5,                  // SA308 C3 · barcode 5529
  "sa308|C6": 0,                  // SA308 C6 · sold out, not in the sheet
  "sa304|C6": 5,                  // SA304 C6 · barcode 5528
  "sa304|C4": 0,                  // SA304 C4 · sold out, not in the sheet
  "sa307|C6": 5,                  // SA307 C6 · barcode 5525
  "sa0866|C2": 5,                 // SA0866 C2 · barcode 5524
  "sa0866|C5": 0,                 // SA0866 C5 · sold out, not in the sheet
  "sa3023|C6": 5,                 // SA3023 C6 · barcode 5521
  "es-25626|c2": 2,               // ES 25626 C2 · barcode 5194
  "es-25637|c3": 2,               // ES 25637 C3 · barcode 5195
  "es-25633|c3": 2,               // ES 25633 C3 · barcode 5196
  "es-25633|c4": 4,               // ES 25633 C4 · barcode 5227
  "es-40044|c8": 2,               // ES 40044 C8 · barcode 5197
  "es-40044|c9": 2,               // ES 40044 C9 · barcode 5210
  "es-88027|c9": 1,               // ES 88027 C9 · barcode 5205
  "es-88027|c5": 3,               // ES 88027 C5 · barcode 5233
  "es-25653|c2": 2,               // ES 25653 C2 · barcode 5212
  "es-25653|c4": 3,               // ES 25653 C4 · barcode 5226
  "es-25647|c1": 1,               // ES 25647 C1 · barcode 5213
  "es-25647|c2": 3,               // ES 25647 C2 · barcode 5229
  "es-88128|c3": 2,               // ES 88128 C3 · barcode 5215
  "es-25654|c4": 2,               // ES 25654 C4 · barcode 5216
  "es-25661|c2": 2,               // ES 25661 C2 · barcode 5225
  "es-40227|c7": 3,               // ES 40227 C7 · barcode 5231
  "es-40227|c4": 3,               // ES 40227 C4 · barcode 5236
  "es-40227|c9": 3,               // ES 40227 C9 · barcode 5239
  "es-25657|c4": 2,               // ES 25657 C4 · barcode 5234
  "es-40120|c4": 4,               // ES 40120 C4 · barcode 5237
  "as-5004|c2": 5,                // AS 5004 C2 · barcode 5552
  "as-88207|c8": 5,               // AS 88207 C8 · barcode 5553
  "as-40231|c1": 4,               // AS 40231 C1 · barcode 5557
  "as-40227|c4": 5,               // AS 40227 C4 · barcode 5558
  "as-40227|c7": 5,               // AS 40227 C7 · barcode 5565
  "as-88026|c7": 5,               // AS 88026 C7 · barcode 5559
  "as-88027|c9": 5,               // AS 88027 C9 · barcode 5561
  "as-40229|c4": 4,               // AS 40229 C4 · barcode 5563
  "as-88297|c5": 5,               // AS 88297 C5 · barcode 5564
  "es-5565|c2": 2,                // ES 5565 C2 · barcode 5318
  "es-5565|c1": 2,                // ES 5565 C1 · barcode 5317
  "es-5982|c3": 2,                // ES 5982 C3 · barcode 5319
  "es-5982|c5": 1,                // ES 5982 C5 · barcode 5320
  "es-5979|c2": 2,                // ES 5979 C2 · barcode 5324
  "es-5979|c1": 2,                // ES 5979 C1 · barcode 5323
  "es-5979|c5": 1,                // ES 5979 C5 · barcode 5325
  "es-5979|c3": 5,                // ES 5979 C3 · barcode 5470
  "an3288-sg|c5": 2,              // AN3288 C5 · barcode 5391
  "an3288-sg|c2": 2,              // AN3288 C2 · barcode 5396
  "an2412|m2": 1,                 // AN2412 M2 · barcode 5398
  "an2412|a1": 1,                 // AN2412 A1 · barcode 5399
  "an2418|b1": 1,                 // AN2418 B1 · barcode 5400
  "an2418|a1": 5,                 // AN2418 A1 · barcode 5499
  "an1005|g1": 1,                 // AN1005 G1 · barcode 5406
  "an1005|m1": 2,                 // AN1005 M1 · barcode 5403
  "an1005|m3": 2,                 // AN1005 M3 · barcode 5404
  "an1005|m2": 1,                 // AN1005 M2 · barcode 5405
  "an2256|b1": 5,                 // AN2256 B1 · barcode 5506
  "an2256|a2": 1,                 // AN2256 A2 · barcode 5411
  "an2256|a4": 2,                 // AN2256 A4 · barcode 5412
  "an2012|c3": 2,                 // AN2012 C3 · barcode 5413
  "an2012|c4": 2,                 // AN2012 C4 · barcode 5414
  "an2012|c1": 2,                 // AN2012 C1 · barcode 5415
  "an2012|c2": 2,                 // AN2012 C2 · barcode 5416
  "an2254|g1": 2,                 // AN2254 G1 · barcode 5417
  "an2254|a3": 3,                 // AN2254 A3 · barcode 5507
  "an2410|a1": 4,                 // AN2410 A1 · barcode 5418
  "an25005|c1": 2,                // AN25005 C1 · barcode 5419
  "an25005|g1": 1,                // AN25005 G1 · barcode 5420
  "an3004|c4": 2,                 // AN3004 C4 · barcode 5422
  "an3004|c1": 1,                 // AN3004 C1 · barcode 5421
  "an4615|c2": 1,                 // AN4615 C2 · barcode 5424
  "an4615|c1": 1,                 // AN4615 C1 · barcode 5423
  "an25009|c1": 2,                // AN25009 C1 · barcode 5425
  "an25009|g1": 2,                // AN25009 G1 · barcode 5426
  "an4605|c3": 2,                 // AN4605 C3 · barcode 5427
  "an4605|c4": 3,                 // AN4605 C4 · barcode 5428
  "an2004|c1": 2,                 // AN2004 C1 · barcode 5429
  "an2004|c2": 5,                 // AN2004 C2 · barcode 5508
  "an2010|c6": 2,                 // AN2010 C6 · barcode 5437
  "an2010|c1": 1,                 // AN2010 C1 · barcode 5438
  "an2010|c2": 1,                 // AN2010 C2 · barcode 5439
  "an2010|c4": 1,                 // AN2010 C4 · barcode 5440
  "an2010|c5": 5,                 // AN2010 C5 · barcode 5510
  "an4606|c5": 2,                 // AN4606 C5 · barcode 5442
  "an4606|c2": 1,                 // AN4606 C2 · barcode 5441
  "an4606|c3": 5,                 // AN4606 C3 · barcode 5511
  "an3010|c2": 5,                 // AN3010 C2 · barcode 5512
  "an3010|c1": 2,                 // AN3010 C1 · barcode 5443
  "an3009|c2": 2,                 // AN3009 C2 · barcode 5444
  "an3009|c4": 1,                 // AN3009 C4 · barcode 5445
  "an2011|c3": 2,                 // AN2011 C3 · barcode 5448
  "an2011|c1": 1,                 // AN2011 C1 · barcode 5446
  "an2011|c6": 2,                 // AN2011 C6 · barcode 5447
  "an5133|a2": 1,                 // AN5133 A2 · barcode 5453
  "an5133|g2": 1,                 // AN5133 G2 · barcode 5454
  "an5133|a1": 5,                 // AN5133 A1 · barcode 5519
  "an3301|c4": 2,                 // AN3301 C4 · barcode 5458
  "an3301|c2": 2,                 // AN3301 C2 · barcode 5456
  "an3002|c3": 1,                 // AN3002 C3 · barcode 5460
  "an3002|c1": 2,                 // AN3002 C1 · barcode 5459
  "an2009|c2": 2,                 // AN2009 C2 · barcode 5461
  "an2009|c4": 2,                 // AN2009 C4 · barcode 5462
  "an2009|c3": 2,                 // AN2009 C3 · barcode 5463
  "an6134|m1": 5,                 // AN6134 M1 · barcode 5492
  "an4607|c4": 4,                 // AN4607 C4 · barcode 5494
  "an2423|m1": 4,                 // AN2423 M1 · barcode 5495
  "an5116|b1": 5,                 // AN5116 B1 · barcode 5496
  "an1077|m2": 5,                 // AN1077 M2 · barcode 5497
  "an2424|m1": 5,                 // AN2424 M1 · barcode 5498
  "an1016|c1": 3,                 // AN1016 C1 · barcode 5501
  "an6014|m1": 1,                 // AN6014 M1 · barcode 5503
  "an2202|c1": 5,                 // AN2202 C1 · barcode 5504
  "an4610|c4": 5,                 // AN4610 C4 · barcode 5505
  "an3006|m1": 5,                 // AN3006 M1 · barcode 5517
  "an4236|c1": 5,                 // AN4236 C1 · barcode 5518
  "an3304|c3": 5,                 // AN3304 C3 · barcode 5516
  "an3298|c4": 5,                 // AN3298 C4 · barcode 5514
  "an60001|C1": 5,                // AN60001 C1 · barcode 5537
  "an24007|C3": 5,                // AN24007 C3 · barcode 5540
  "an2001-opt|C5": 5,             // AN2001 C5 · barcode 5532
  "an13457|C4A": 5,               // AN13457 C4A · barcode 5544
};
