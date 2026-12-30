// Government agencies shown in the logo row on the home page, each backed by a
// project in the portfolio (`project` is its slug in data/projects.ts).
// Logos live in public/clients/<slug>.webp; the site shows the 256px copies in public/clients/w256/<slug>.avif and .webp
export const governmentClients: { slug: string; name: string; nameEn: string; project: string }[] = [
  { slug: 'nesdc', name: 'สภาพัฒน์ฯ', nameEn: 'NESDC', project: 'nesdc' },
  { slug: 'nacc', name: 'สำนักงาน ป.ป.ช.', nameEn: 'NACC', project: 'nacc-office' },
  { slug: 'police', name: 'สำนักงานตำรวจแห่งชาติ', nameEn: 'Royal Thai Police', project: 'royal-thai-police-pathumwan' },
  { slug: 'srt', name: 'การรถไฟแห่งประเทศไทย', nameEn: 'State Railway of Thailand', project: 'state-railway-of-thailand' },
  { slug: 'mwa', name: 'การประปานครหลวง', nameEn: 'Metropolitan Waterworks Authority', project: 'mwa-181-units' },
  { slug: 'aerothai', name: 'วิทยุการบินแห่งประเทศไทย', nameEn: 'AEROTHAI', project: 'aerothai' },
  { slug: 'siriraj', name: 'โรงพยาบาลศิริราช', nameEn: 'Siriraj Hospital', project: 'siriraj-hospital' },
  { slug: 'thammasat', name: 'มหาวิทยาลัยธรรมศาสตร์', nameEn: 'Thammasat University', project: 'thammasat-rangsit' },
  { slug: 'swu', name: 'มหาวิทยาลัยศรีนครินทรวิโรฒ', nameEn: 'Srinakharinwirot University', project: 'swu-ongkharak' },
  { slug: 'pgvim', name: 'สถาบันดนตรีกัลยาณิวัฒนา', nameEn: 'Princess Galyani Vadhana Institute of Music', project: 'princess-galyani-music-institute' },
  { slug: 'dpo', name: 'องค์การส่งเสริมกิจการโคนมฯ (อ.ส.ค.)', nameEn: 'Dairy Farming Promotion Organization', project: 'dairy-farming-promotion-organization' },
  { slug: 'satriwitthaya', name: 'โรงเรียนสตรีวิทยา', nameEn: 'Satriwitthaya School', project: 'satriwitthaya-school' },
  { slug: 'pea', name: 'การไฟฟ้าส่วนภูมิภาค', nameEn: 'Provincial Electricity Authority', project: 'pea-head-office' },
  { slug: 'ku', name: 'มหาวิทยาลัยเกษตรศาสตร์', nameEn: 'Kasetsart University', project: 'ku-mechanical-engineering' },
  { slug: 'kmutnb', name: 'มหาวิทยาลัยเทคโนโลยีพระจอมเกล้าพระนครเหนือ', nameEn: 'King Mongkut’s University of Technology North Bangkok', project: 'kmutnb-dormitory' },
  { slug: 'dip', name: 'กรมทรัพย์สินทางปัญญา', nameEn: 'Department of Intellectual Property', project: 'dip-ministry-of-commerce' },
]
