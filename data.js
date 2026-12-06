/* ChinaParts parts desk, phase 1 mock-up. Every name, price and amount here is EXAMPLE DATA.
   Parts: the 38 products listed on chinaparts.asia (5 Dec 2026). Prices and stock are made up. */
window.PARTS = [
  // [code, name, part no, brand, category, example price RM, stock]
  ['P001', 'WP6G valve tappet', '12273399', 'Weichai', 'Engine', 48, 24],
  ['P002', 'Turbo oil return pipe, Weichai WP6G', '13022447', 'Weichai', 'Engine', 95, 10],
  ['P003', 'WP6G175 engine thermostat', '13021132', 'Weichai', 'Engine', 120, 16],
  ['P004', 'WP6G fuel injection pump', '13037791 / 13037828', 'Weichai', 'Fuel system', 3850, 3],
  ['P005', 'Brake pad', '2V9136', 'SDLG', 'Brake', 85, 60],
  ['P006', 'ZF transmission selector valve', 'SP206919 / 0735 372 300', 'ZF', 'Transmission', null, 2],
  ['P007', 'ZL40 / ZL50C reverse gear piston', '301004', 'XGMA', 'Transmission', 260, 6],
  ['P008', 'ZL50H gear selector assembly', 'ZL50H-GS', 'ChangLin', 'Transmission', 1450, 2],
  ['P009', 'CLG862H fuel injection pump', '13C1281', 'LiuGong', 'Fuel system', 4200, 2],
  ['P010', '8.3 fuel pump, Cummins 6CT / ISC', '4954200 / 4088604', 'Cummins', 'Fuel system', 2650, 4],
  ['P011', 'CLG856 starter relay', '46C6183 / JX100-24AC', 'LiuGong', 'Electrical', 145, 12],
  ['P012', '8.3L diesel engine alternator', 'C3935530 / SP100755', 'Cummins', 'Electrical', 1380, 3],
  ['P013', 'WP6G connecting rod bush', 'WP6G-CRB', 'Weichai', 'Engine', 38, 30],
  ['P014', 'Nozzle / injector M14 for small fuel pump', 'DLLA155P657', 'Weichai', 'Fuel system', 160, 20],
  ['P015', 'Injector assembly', '12270162 / 12153057', 'Weichai', 'Fuel system', 690, 8],
  ['P016', 'WP6G oil pan gasket', 'C03AL-4M2969', 'Weichai', 'Engine', 65, 14],
  ['P017', 'Gasket', 'GSK-GEN', 'Weichai', 'Engine', 25, 40],
  ['P018', 'Brake caliper lock', '251800280 / 251800281', 'LonKing', 'Brake', 55, 18],
  ['P019', 'ChangLin ZL30 handbrake valve', 'ZL30-HBV', 'ChangLin', 'Brake', 340, 5],
  ['P020', 'Brake disc', 'BD-ZL50', 'XCMG', 'Brake', 420, 6],
  ['P021', 'Drive shaft', 'DS-ZL50', 'XCMG', 'Axle', 1980, 2],
  ['P022', 'Valve', 'VLV-GEN', 'SEM', 'Hydraulic', 210, 9],
  ['P023', 'Oil pump assembly', 'OPA-WP6', 'Weichai', 'Engine', 880, 4],
  ['P024', 'Water pump assembly', 'WPA-WP6', 'Weichai', 'Engine', 520, 5],
  ['P025', 'Snap ring', 'SR-GEN', 'XGMA', 'Transmission', 12, 100],
  ['P026', 'Caterpillar 966H wheel loader (machine)', 'CAT-966H', 'Caterpillar', 'Machines', null, 1],
  ['P027', 'SDLG drive shaft and other spare parts', 'SDLG-DS', 'SDLG', 'Axle', 1850, 2],
  ['P028', 'Air filters', 'AF-K2640', 'Lovol', 'Filters', 140, 25],
  ['P029', 'Brake and differential parts', 'BDP-SET', 'SDLG', 'Axle', 360, 6],
  ['P030', 'Gear ring', 'GR-ZL50', 'ShanTui', 'Axle', 780, 3],
  ['P031', 'Oil seal', 'OS-GEN', 'YuTong', 'Axle', 22, 80],
  ['P032', 'Sun gear', 'SG-ZL50', 'ShanTui', 'Axle', 450, 4],
  ['P033', 'Forklift Heli engine, Xichai', 'HELI-XC', 'Foton', 'Machines', null, 1],
  ['P034', 'Electrical system parts', 'ELEC-SET', 'XCMG', 'Electrical', 180, 10],
  ['P035', 'Brake caliper assembly', 'BCA-ZL50', 'LonKing', 'Brake', 980, 4],
  ['P036', 'Brake repair kits', 'BRK-ZL50', 'LonKing', 'Brake', 160, 15],
  ['P037', 'Brake pistons', 'BP-ZL50', 'JinCheng', 'Brake', 95, 20],
  ['P038', 'Brake pads', 'BPD-ZL50', 'ChengGong', 'Brake', 75, 40]
].map(([code, name, no, brand, cat, price, stock]) => ({ code, name, no, brand, cat, price, stock }));

window.CUSTOMERS = {
  tanhock: { name: 'Tan Hock Construction Sdn Bhd', contact: 'Mr Tan Ah Hock', city: 'Kulai, Johor', mail: 'tanhock@example.my', lang: 'zh', terms: 'full', tin: 'C21458796020', country: 'MY' },
  senai: { name: 'Senai Quarry Sdn Bhd', contact: 'Rajesh Kumar', city: 'Senai, Johor', mail: 'rajesh@example.my', lang: 'en', terms: 'monthly', tin: 'C10293847560', country: 'MY' },
  woodlands: { name: 'Woodlands Plant Hire Pte Ltd', contact: 'Daniel Lim', city: 'Woodlands, Singapore', mail: 'daniel@example.sg', lang: 'en', terms: 'full', tin: 'EI00000000020', country: 'SG' },
  srimuda: { name: 'Ladang Sri Muda', contact: 'Encik Azman', city: 'Kluang, Johor', mail: 'azman@example.my', lang: 'ms', terms: 'full', tin: 'IG20384756100', country: 'MY' },
  kimseng: { name: 'Kim Seng Engineering Sdn Bhd', contact: 'Ms Lee Mei Ling', city: 'Pasir Gudang, Johor', mail: 'meiling@example.my', lang: 'en', terms: 'monthly', tin: 'C20983746510', country: 'MY' },
  binajaya: { name: 'Bina Jaya Workshop', contact: 'Encik Faizal', city: 'Skudai, Johor', mail: 'faizal@example.my', lang: 'ms', terms: 'full', tin: '', country: 'MY' }
};

/* stage: enquiry | price | quote | waiting | order | delivery | invoice | paid
   Each job starts with the mail that created it; the agent's fields point back to a sentence in it. */
window.JOBS = [
  { id: 'J2612-001', cust: 'tanhock', stage: 'enquiry', urgent: false, since: 'Today 09:12',
    mail: { from: 'Mr Tan Ah Hock', subject: '询价：柳工856启动继电器', at: 'Today 09:12', photo: 'Nameplate photo: LIUGONG 46C6183',
      body: '老板你好，\n\n我们的柳工856装载机启动不了，师傅说是启动继电器坏了。附上铭牌照片，型号是46C6183。\n需要2个，送到古来工地。请报价，谢谢。\n\n陈亚福\nTan Hock Construction' },
    fields: [['Part', 'CLG856 starter relay', '附上铭牌照片，型号是46C6183'], ['Machine', 'LiuGong CLG856', '我们的柳工856装载机启动不了'], ['Quantity', '2', '需要2个'], ['Deliver to', 'Site in Kulai', '送到古来工地'], ['Language', 'Chinese', 'whole mail']],
    match: [['P011', 'Part number 46C6183 on the nameplate'], ['P034', 'Same machine, electrical']],
    lines: [{ part: 'P011', qty: 2 }] },
  { id: 'J2612-002', cust: 'senai', stage: 'price', urgent: true, since: 'Today 08:40',
    mail: { from: 'Rajesh Kumar', subject: 'ZF selector valve SP206919 urgent', at: 'Today 08:40',
      body: 'Hi,\n\nOur XCMG loader is stuck in neutral. The workshop says the ZF transmission selector valve has failed, part no. SP206919 (0735 372 300).\nPlease quote 1 unit. We need it this week if possible, the machine is down.\n\nThanks,\nRajesh\nSenai Quarry' },
    fields: [['Part', 'ZF transmission selector valve', 'part no. SP206919 (0735 372 300)'], ['Machine', 'XCMG wheel loader', 'Our XCMG loader is stuck in neutral'], ['Quantity', '1', 'Please quote 1 unit'], ['Urgency', 'This week, machine down', 'We need it this week if possible'], ['Language', 'English', 'whole mail']],
    match: [['P006', 'Part number SP206919']], picked: 'P006',
    lines: [{ part: 'P006', qty: 1 }] },
  { id: 'J2612-003', cust: 'woodlands', stage: 'quote', urgent: false, since: 'Yesterday 16:05',
    mail: { from: 'Daniel Lim', subject: 'Thermostat for Weichai WP6G', at: 'Yesterday 16:05',
      body: 'Hello ChinaParts,\n\nCan you quote 4 pcs WP6G175 engine thermostat, 13021132, for our SEM 652 loaders? Delivery to our yard in Woodlands, Singapore.\n\nRegards,\nDaniel Lim\nWoodlands Plant Hire' },
    fields: [['Part', 'WP6G175 engine thermostat', '4 pcs WP6G175 engine thermostat, 13021132'], ['Machine', 'SEM 652', 'for our SEM 652 loaders'], ['Quantity', '4', '4 pcs'], ['Deliver to', 'Woodlands, Singapore', 'Delivery to our yard in Woodlands, Singapore'], ['Language', 'English', 'whole mail']],
    match: [['P003', 'Part number 13021132']], picked: 'P003',
    lines: [{ part: 'P003', qty: 4 }, { part: 'P016', qty: 4, extra: 'Agent added: gaskets usually replaced with the thermostat' }] },
  { id: 'J2612-004', cust: 'srimuda', stage: 'waiting', urgent: true, since: 'Yesterday 11:30',
    mail: { from: 'Encik Azman', subject: 'Pad brek 2V9136 segera', at: 'Yesterday 10:02',
      body: 'Salam tuan,\n\nKami perlukan pad brek 2V9136 sebanyak 8 keping untuk loader SDLG di ladang. Segera ya, brek sudah haus.\nBoleh hantar ke Kluang?\n\nTerima kasih,\nAzman\nLadang Sri Muda' },
    fields: [['Part', 'Brake pad 2V9136', 'pad brek 2V9136'], ['Machine', 'SDLG loader', 'untuk loader SDLG'], ['Quantity', '8', 'sebanyak 8 keping'], ['Deliver to', 'Kluang', 'Boleh hantar ke Kluang?'], ['Language', 'Malay', 'whole mail']],
    match: [['P005', 'Part number 2V9136']], picked: 'P005', quoteNo: 'Q2612-004', sentAt: 'Yesterday 11:30',
    lines: [{ part: 'P005', qty: 8 }] },
  { id: 'J2612-005', cust: 'kimseng', stage: 'invoice', urgent: false, since: '2 Dec',
    mail: { from: 'Ms Lee Mei Ling', subject: 'RE: Quote Q2612-005 Cummins 8.3 fuel pump', at: '1 Dec 14:20',
      body: 'Hi,\n\nQuote accepted, please proceed with 1 unit 8.3 fuel pump 4954200. Put it on our monthly account as usual.\n\nMei Ling\nKim Seng Engineering' },
    fields: [['Part', '8.3 fuel pump', '1 unit 8.3 fuel pump 4954200'], ['Quantity', '1', '1 unit'], ['Payment', 'Monthly account', 'Put it on our monthly account'], ['Language', 'English', 'whole mail']],
    match: [['P010', 'Part number 4954200']], picked: 'P010', quoteNo: 'Q2612-005', orderNo: 'O2612-005', deliveredAt: '4 Dec', signer: 'Ahmad (store)',
    lines: [{ part: 'P010', qty: 1 }] },
  { id: 'J2612-006', cust: 'binajaya', stage: 'invoice', urgent: false, since: '3 Dec', einv: 'rejected',
    mail: { from: 'Encik Faizal', subject: 'Order seal minyak dan gear matahari', at: '28 Nov 09:45',
      body: 'Assalamualaikum,\n\nSaya setuju dengan sebut harga. Sila hantar 10 oil seal dan 1 sun gear ke bengkel kami di Skudai. Bayar penuh semasa terima.\n\nFaizal\nBina Jaya Workshop' },
    fields: [['Parts', 'Oil seal, sun gear', '10 oil seal dan 1 sun gear'], ['Quantity', '10 + 1', '10 oil seal dan 1 sun gear'], ['Payment', 'Pay in full on delivery', 'Bayar penuh semasa terima'], ['Language', 'Malay', 'whole mail']],
    match: [['P031', 'Named in the mail'], ['P032', 'Named in the mail']], picked: 'P031', quoteNo: 'Q2611-031', orderNo: 'O2611-031', deliveredAt: '3 Dec', signer: 'Faizal', invNo: 'INV2612-002',
    lines: [{ part: 'P031', qty: 10 }, { part: 'P032', qty: 1 }] },
  { id: 'J2611-027', cust: 'senai', stage: 'paid', since: '24 Nov',
    mail: { from: 'Rajesh Kumar', subject: 'Air filters for Lovol engines', at: '18 Nov 10:10', body: 'Hi, please send 6 air filters K2640 as before. Monthly account.\nRajesh' },
    fields: [['Part', 'Air filters', 'air filters K2640'], ['Quantity', '6', '6 air filters']],
    match: [['P028', 'Part number K2640']], picked: 'P028', quoteNo: 'Q2611-027', orderNo: 'O2611-027', deliveredAt: '20 Nov', signer: 'Rajesh', invNo: 'INV2611-019', einv: 'valid', paidAt: '24 Nov',
    lines: [{ part: 'P028', qty: 6 }] }
];

/* Mail that is not a job */
window.OTHER_MAIL = [
  { id: 'm-other-1', from: 'Shopee Seller Centre', subject: 'Your weekly seller report', at: 'Today 07:00', kind: 'other', body: 'Your shop had 0 orders this week.' },
  { id: 'm-handled-1', from: 'Ms Lee Mei Ling', subject: 'Thanks, fuel pump received', at: '4 Dec 17:31', kind: 'handled', job: 'J2612-005', body: 'Received the pump today, thanks for the fast delivery.\nMei Ling' }
];

/* Words for the quote document in the customer's language */
window.DOCWORDS = {
  en: { quote: 'Quotation', invoice: 'Invoice', invno: 'Invoice no.', to: 'To', no: 'Quote no.', date: 'Date', item: 'Item', partno: 'Part no.', qty: 'Qty', unit: 'Unit price', amt: 'Amount', total: 'Total', valid: 'Valid for 14 days. All parts in stock in Johor Bahru.', pay: { full: 'Payment: in full before delivery (DuitNow, PayNow or bank transfer).', monthly: 'Payment: added to your monthly account.' }, cover: (c, n) => `Dear ${c},\n\nThank you for your enquiry. Please find our quotation ${n} attached.\nAll parts are in stock in Johor Bahru and can be delivered within 2 working days of your confirmation.\n\nReply "OK" to confirm the order.\n\nBest regards,\nChinaParts` },
  ms: { quote: 'Sebut harga', invoice: 'Invois', invno: 'No. invois', to: 'Kepada', no: 'No. sebut harga', date: 'Tarikh', item: 'Barang', partno: 'No. part', qty: 'Kuantiti', unit: 'Harga seunit', amt: 'Jumlah', total: 'Jumlah besar', valid: 'Sah selama 14 hari. Semua part ada stok di Johor Bahru.', pay: { full: 'Bayaran: penuh sebelum penghantaran (DuitNow, PayNow atau pindahan bank).', monthly: 'Bayaran: dimasukkan ke akaun bulanan anda.' }, cover: (c, n) => `Salam ${c},\n\nTerima kasih atas pertanyaan anda. Sila lihat sebut harga ${n} yang dilampirkan.\nSemua part ada stok di Johor Bahru dan boleh dihantar dalam 2 hari bekerja selepas pengesahan.\n\nBalas "OK" untuk mengesahkan pesanan.\n\nTerima kasih,\nChinaParts` },
  zh: { quote: '报价单', invoice: '发票', invno: '发票编号', to: '致', no: '报价编号', date: '日期', item: '品名', partno: '零件号', qty: '数量', unit: '单价', amt: '金额', total: '合计', valid: '报价有效期14天。所有零件新山现货。', pay: { full: '付款：交货前全额付款（DuitNow、PayNow或银行转账）。', monthly: '付款：计入贵司月结账户。' }, cover: (c, n) => `${c} 您好，\n\n感谢您的询价。附上我们的报价单 ${n}。\n所有零件新山现货，确认后2个工作日内可送达。\n\n回复"OK"即可确认订单。\n\nChinaParts 敬上` }
};
