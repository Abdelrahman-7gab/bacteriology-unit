/**
 * Bacteriology Unit — Culture & Sensitivity Lab Assistant
 * 100% Client-Side In-Browser Execution
 * Features: Searchable Autocomplete, Egyptian Trade Name Auto-population,
 * Direct Browser Word (.docx) Export, Exact Paper Print Preview, LocalStorage Persistence.
 */

// Default bundled antibiotic dataset
const DEFAULT_ANTIBIOTICS = [
  {
    "id": "amikacin",
    "generic": "Amikacin",
    "category": "Aminoglycosides",
    "aliases": [
      "Amikacin",
      "AK",
      "Amikin",
      "Mikacin"
    ],
    "tradeNames": [
      "Amikin"
    ]
  },
  {
    "id": "amoxicillin_clavulanate",
    "generic": "Amoxicillin/Clavulanic acid",
    "category": "Penicillins + BLI",
    "aliases": [
      "Amoxicillin / Clavulanic acid",
      "Amoxicillin/Clavulanic acid",
      "Co-amoxiclav",
      "Augmentin",
      "Augementin",
      "AMC"
    ],
    "tradeNames": [
      "Amoxilanic",
      "Augementin",
      "Curam",
      "Deltaclav",
      "E-Moxclav",
      "Hibiotic",
      "Magnabiotic",
      "Megamox."
    ]
  },
  {
    "id": "ampicillin",
    "generic": "Ampicillin",
    "category": "Penicillins",
    "aliases": [
      "Ampicillin",
      "AMP"
    ],
    "tradeNames": [
      "Ampicillin",
      "Epicocillin"
    ]
  },
  {
    "id": "ampicillin_sulbactam",
    "generic": "Ampicillin/Sulbactam",
    "category": "Penicillins + BLI",
    "aliases": [
      "Ampicillin / Sulbactam",
      "Ampicillin/Sulbactam",
      "Amp/Sulb",
      "SAM",
      "Unasyn",
      "Unictam"
    ],
    "tradeNames": [
      "Ampictam",
      "Sulbin",
      "Unasyn",
      "Unictam"
    ]
  },
  {
    "id": "azithromycin",
    "generic": "Azithromycin",
    "category": "Macrolides",
    "aliases": [
      "Azithromycin",
      "AZM"
    ],
    "tradeNames": [
      "Azitro",
      "Zisukan",
      "Zithromax"
    ]
  },
  {
    "id": "aztreonam",
    "generic": "Aztreonam",
    "category": "Monobactams",
    "aliases": [
      "Aztreonam",
      "ATM"
    ],
    "tradeNames": [
      "Azactam"
    ]
  },
  {
    "id": "cefaclor",
    "generic": "Cefaclor",
    "category": "Cephalosporins (2nd Gen)",
    "aliases": [
      "Cefaclor",
      "CEC",
      "Ceclor"
    ],
    "tradeNames": [
      "Bacticlor",
      "Clorocef",
      "Eclor",
      "Cefbiolor",
      "cloracefmr",
      "Ianaclor",
      "Misaclor"
    ]
  },
  {
    "id": "cefadroxil",
    "generic": "Cefadroxil",
    "category": "Cephalosporins (1st Gen)",
    "aliases": [
      "Cefadroxil",
      "CFR"
    ],
    "tradeNames": [
      "Biodroxil",
      "Curisafe",
      "Duricef",
      "Ibilex"
    ]
  },
  {
    "id": "cefazolin",
    "generic": "Cefazolin",
    "category": "Cephalosporins (1st Gen)",
    "aliases": [
      "Cefazolin",
      "CZO"
    ],
    "tradeNames": [
      "Cefamezin",
      "Kefzol",
      "Zepilen"
    ]
  },
  {
    "id": "cefepime",
    "generic": "Cefepime",
    "category": "Cephalosporins (4th Gen)",
    "aliases": [
      "Cefepime",
      "FEP",
      "Maxipime",
      "Wincef",
      "Cefedine",
      "Cefipime"
    ],
    "tradeNames": [
      "Cefedine",
      "Cefipime",
      "Maxipime",
      "Wincef"
    ]
  },
  {
    "id": "cefixime",
    "generic": "Cefixime",
    "category": "Cephalosporins (3rd Gen)",
    "aliases": [
      "Cefixime",
      "CFM",
      "Suprax",
      "Ximacef"
    ],
    "tradeNames": [
      "Ximacef",
      "Biocefixim",
      "cefabrum",
      "Cefalotrigenex",
      "Flavicef",
      "Hebxime",
      "Oracef, etc..."
    ]
  },
  {
    "id": "cefdinir",
    "generic": "Cefdinir",
    "category": "Cephalosporins (3rd Gen)",
    "aliases": [
      "Cefdinir",
      "CDR"
    ],
    "tradeNames": [
      "Cefdin",
      "Dinar",
      "Omnicef"
    ]
  },
  {
    "id": "cefoperazone",
    "generic": "Cefoperazone",
    "category": "Cephalosporins (3rd Gen)",
    "aliases": [
      "Cefoperazone",
      "CFP",
      "Cefobid",
      "Cefazone"
    ],
    "tradeNames": [
      "Cefazone",
      "Cefobid ",
      "Cefozon",
      "Cefrazone",
      "Cefron",
      "Cefrone",
      "Maxbiotic",
      "Bactirix, etc..."
    ]
  },
  {
    "id": "cefoperazone_sulbactam",
    "generic": "Cefoperazone/Sulbactam",
    "category": "Cephalosporins + BLI",
    "aliases": [
      "Cefoperazone / Sulbactam",
      "Cefoperazone/Sulbactam",
      "Sulperazon",
      "Sulbacef",
      "Peractam"
    ],
    "tradeNames": [
      "Sulperazon",
      "Sulbacef",
      "Peractam",
      "Cefoctam",
      "Bactirix",
      "Cefazoneplus",
      "Sulerazon, etc..."
    ]
  },
  {
    "id": "cefotaxime",
    "generic": "Cefotaxime",
    "category": "Cephalosporins (3rd Gen)",
    "aliases": [
      "Cefotaxime",
      "CTX"
    ],
    "tradeNames": [
      "Ceforan",
      "Cefotax",
      "Cefotaxim",
      "Claforan"
    ]
  },
  {
    "id": "cefoxitin",
    "generic": "Cefoxitin",
    "category": "Cephamycins (2nd Gen)",
    "aliases": [
      "Cefoxitin",
      "FOX"
    ],
    "tradeNames": [
      "Cefoxitin",
      "Mefoxin"
    ]
  },
  {
    "id": "ceftazidime",
    "generic": "Ceftazidime",
    "category": "Cephalosporins (3rd Gen)",
    "aliases": [
      "Ceftazidime",
      "CAZ",
      "Fortum",
      "Kefadim"
    ],
    "tradeNames": [
      "Cefizim",
      "Fortum",
      "Kefadim",
      "Sigmazidine",
      "Cefidime",
      "Ceftidin",
      "ceftazime",
      "Inazad, etc..."
    ]
  },
  {
    "id": "ceftazidime_avibactam",
    "generic": "Ceftazidime / Avibactam",
    "category": "Novel Beta-lactam / BLI",
    "aliases": [
      "Ceftazidime-Avibactam",
      "CZA"
    ],
    "tradeNames": [
      "Zavicefta"
    ]
  },
  {
    "id": "ceftriaxone",
    "generic": "Ceftriaxone",
    "category": "Cephalosporins (3rd Gen)",
    "aliases": [
      "Ceftriaxone",
      "CRO"
    ],
    "tradeNames": [
      "Cefaxone",
      "Cefotrix",
      "Mesporin",
      "Oframax",
      "Rocephin",
      "Triaxone"
    ]
  },
  {
    "id": "ceftolozane_tazobactam",
    "generic": "Ceftolozane / Tazobactam",
    "category": "Novel Beta-lactam / BLI",
    "aliases": [
      "Ceftolozane-Tazobactam",
      "C/T"
    ],
    "tradeNames": [
      "Zerbaxa"
    ]
  },
  {
    "id": "cefuroxime",
    "generic": "Cefuroxime",
    "category": "Cephalosporins (2nd Gen)",
    "aliases": [
      "Cefuroxime",
      "CXM",
      "Zinacef",
      "Zinnat",
      "Zinnacef"
    ],
    "tradeNames": [
      "Zinnacef"
    ]
  },
  {
    "id": "cephalexin",
    "generic": "Cephalexin",
    "category": "Cephalosporins (1st Gen)",
    "aliases": [
      "Cephalexin",
      "LEX"
    ],
    "tradeNames": [
      "Ceporex",
      "Keflex",
      "Ospexin"
    ]
  },
  {
    "id": "ciprofloxacin",
    "generic": "Ciprofloxacin",
    "category": "Fluoroquinolones",
    "aliases": [
      "Ciprofloxacin",
      "CIP"
    ],
    "tradeNames": [
      "Baflox",
      "Cifran",
      "Cipro",
      "Ciprocin",
      "Ciprofar",
      "Miocen",
      "Raniflox",
      "Serviflox"
    ]
  },
  {
    "id": "clarithromycin",
    "generic": "Clarithromycin",
    "category": "Macrolides",
    "aliases": [
      "Clarithromycin",
      "CLR"
    ],
    "tradeNames": [
      "Clacide",
      "Clarikan",
      "Klacid"
    ]
  },
  {
    "id": "clindamycin",
    "generic": "Clindamycin",
    "category": "Lincosamides",
    "aliases": [
      "Clindamycin",
      "CC"
    ],
    "tradeNames": [
      "Clindam",
      "Dalacin C"
    ]
  },
  {
    "id": "colistin",
    "generic": "Colistin (Colistimethate sodium)",
    "category": "Polymyxins",
    "aliases": [
      "Colistin",
      "Polymyxin E",
      "CST"
    ],
    "tradeNames": [
      "Colistin",
      "Colistat",
      "Colomycin"
    ]
  },
  {
    "id": "daptomycin",
    "generic": "Daptomycin",
    "category": "Lipopeptides",
    "aliases": [
      "Daptomycin",
      "DAP"
    ],
    "tradeNames": [
      "Cubicin"
    ]
  },
  {
    "id": "doxycycline",
    "generic": "Doxycycline",
    "category": "Tetracyclines",
    "aliases": [
      "Doxycycline",
      "DOX"
    ],
    "tradeNames": [
      "Doxydo",
      "Doxymycin",
      "Vibramycin"
    ]
  },
  {
    "id": "ertapenem",
    "generic": "Ertapenem",
    "category": "Carbapenems",
    "aliases": [
      "Ertapenem",
      "ETP"
    ],
    "tradeNames": [
      "Ertacarb",
      "Invanz"
    ]
  },
  {
    "id": "fosfomycin",
    "generic": "Fosfomycin",
    "category": "Urinary Tract Specifics",
    "aliases": [
      "Fosfomycin trometamol",
      "FOS"
    ],
    "tradeNames": [
      "Fosfocina",
      "Monuril",
      "Uro-Fosfomycin"
    ]
  },
  {
    "id": "gentamicin",
    "generic": "Gentamicin",
    "category": "Aminoglycosides",
    "aliases": [
      "Gentamicin",
      "GEN",
      "Garamycin"
    ],
    "tradeNames": [
      "Garamycin."
    ]
  },
  {
    "id": "imipenem_cilastatin",
    "generic": "Imipenem / Cilastatin",
    "category": "Carbapenems",
    "aliases": [
      "Imipenem",
      "IPM"
    ],
    "tradeNames": [
      "Cilam",
      "Imipen",
      "Tienam"
    ]
  },
  {
    "id": "levofloxacin",
    "generic": "Levofloxacin",
    "category": "Fluoroquinolones",
    "aliases": [
      "Levofloxacin",
      "LEV",
      "Tavanic",
      "Lee-flox",
      "Levaquin"
    ],
    "tradeNames": [
      "Alfacef",
      "Larivex",
      "Lee-flox",
      "Levanic",
      "Levomagictam",
      "Levoxin",
      "Tavanic",
      "Tavacin"
    ]
  },
  {
    "id": "linezolid",
    "generic": "Linezolid",
    "category": "Oxazolidinones",
    "aliases": [
      "Linezolid",
      "LZD"
    ],
    "tradeNames": [
      "Averozolid",
      "Linezolid",
      "Linozid",
      "Zyvox"
    ]
  },
  {
    "id": "meropenem",
    "generic": "Meropenem",
    "category": "Carbapenems",
    "aliases": [
      "Meropenem",
      "MEM"
    ],
    "tradeNames": [
      "Meponem",
      "Meropen",
      "Meronem",
      "Ronem"
    ]
  },
  {
    "id": "moxifloxacin",
    "generic": "Moxifloxacin",
    "category": "Fluoroquinolones",
    "aliases": [
      "Moxifloxacin",
      "MXF"
    ],
    "tradeNames": [
      "Avalox",
      "Avelox",
      "Moxiflox"
    ]
  },
  {
    "id": "nitrofurantoin",
    "generic": "Nitrofurantoin",
    "category": "Urinary Tract Specifics",
    "aliases": [
      "Nitrofurantoin",
      "NFT",
      "Macrofuran",
      "Uvamin",
      "Furadantin"
    ],
    "tradeNames": [
      "Macrofuran",
      "Uvamin"
    ]
  },
  {
    "id": "norfloxacin",
    "generic": "Norfloxacin",
    "category": "Fluoroquinolones",
    "aliases": [
      "Norfloxacin",
      "NOR"
    ],
    "tradeNames": [
      "Epinefron",
      "Noracin",
      "Norbactin"
    ]
  },
  {
    "id": "ofloxacin",
    "generic": "Ofloxacin",
    "category": "Fluoroquinolones",
    "aliases": [
      "Ofloxacin",
      "OFX",
      "Tarivid",
      "Kiroll",
      "Oflox"
    ],
    "tradeNames": [
      "Globacin",
      "Kiroll",
      "Occufloxin",
      "Oflicin",
      "Oflox",
      "Ofloxacin, etc"
    ]
  },
  {
    "id": "piperacillin_tazobactam",
    "generic": "Piperacillin / Tazobactam",
    "category": "Penicillins + BLI",
    "aliases": [
      "Pip/Tazo",
      "TZP"
    ],
    "tradeNames": [
      "Piperacilline-Tazobactam",
      "Piptaz",
      "Tazocin",
      "Tazopen"
    ]
  },
  {
    "id": "teicoplanin",
    "generic": "Teicoplanin",
    "category": "Glycopeptides",
    "aliases": [
      "Teicoplanin",
      "TEC"
    ],
    "tradeNames": [
      "Targocid",
      "Teicoplan"
    ]
  },
  {
    "id": "tigecycline",
    "generic": "Tigecycline",
    "category": "Glycylcyclines",
    "aliases": [
      "Tigecycline",
      "TGC"
    ],
    "tradeNames": [
      "Tigatrend",
      "Tygacil"
    ]
  },
  {
    "id": "tobramycin",
    "generic": "Tobramycin",
    "category": "Aminoglycosides",
    "aliases": [
      "Tobramycin",
      "TOB"
    ],
    "tradeNames": [
      "Nebcin",
      "Tobra"
    ]
  },
  {
    "id": "trimethoprim_sulfamethoxazole",
    "generic": "Trimethoprim/Sulfamethoxazol",
    "category": "Folate Pathway Inhibitors",
    "aliases": [
      "Trimethoprim / Sulfamethoxazole",
      "Trimethoprim/Sulfamethoxazole",
      "Trimethoprim/Sulfamethoxazol",
      "Co-trimoxazole",
      "SXT",
      "Bactrim",
      "Septazol",
      "Septrin",
      "Sutrim"
    ],
    "tradeNames": [
      "Septazol",
      "Septrin",
      "Sutrim"
    ]
  },
  {
    "id": "spiramycin",
    "generic": "Spiramycin",
    "category": "Macrolides",
    "aliases": ["Spiramycin", "Rovamycine"],
    "tradeNames": ["Rovamycine"]
  },
  {
    "id": "streptomycin",
    "generic": "Streptomycin",
    "category": "Aminoglycosides",
    "aliases": ["Streptomycin", "STR", "Cidomycin"],
    "tradeNames": ["Cidomycin", "Streptomycin"]
  },
  {
    "id": "sulbactam",
    "generic": "Sulbactam",
    "category": "Penicillins + BLI",
    "aliases": ["Sulbactam", "Sulbin", "Unictam"],
    "tradeNames": ["Sulbin", "Unictam"]
  },
  {
    "id": "sultamicillin",
    "generic": "Sultamicillin",
    "category": "Penicillins + BLI",
    "aliases": ["Sultamicillin", "Unasyn"],
    "tradeNames": ["Unasyn"]
  },
  {
    "id": "vancomycin",
    "generic": "Vancomycin",
    "category": "Glycopeptides",
    "aliases": [
      "Vancomycin",
      "VAN"
    ],
    "tradeNames": [
      "Celovan",
      "Vancocin",
      "Vancomix"
    ]
  }
];

// Default bundled pathogens & organisms dataset
const DEFAULT_ORGANISMS = [
  { id: "e_coli", name: "E. coli", category: "Gram-Negative Bacillus" },
  { id: "escherichia_coli", name: "Escherichia coli", category: "Gram-Negative Bacillus" },
  { id: "klebsiella_pneumoniae", name: "Klebsiella pneumoniae", category: "Gram-Negative Bacillus" },
  { id: "k_pneumoniae", name: "K. pneumoniae", category: "Gram-Negative Bacillus" },
  { id: "proteus_mirabilis", name: "Proteus mirabilis", category: "Gram-Negative Bacillus" },
  { id: "proteus_vulgaris", name: "Proteus vulgaris", category: "Gram-Negative Bacillus" },
  { id: "pseudomonas_aeruginosa", name: "Pseudomonas aeruginosa", category: "Gram-Negative Non-Fermenter" },
  { id: "p_aeruginosa", name: "P. aeruginosa", category: "Gram-Negative Non-Fermenter" },
  { id: "enterococcus_faecalis", name: "Enterococcus faecalis", category: "Gram-Positive Coccus" },
  { id: "enterococcus_faecium", name: "Enterococcus faecium", category: "Gram-Positive Coccus" },
  { id: "staphylococcus_saprophyticus", name: "Staphylococcus saprophyticus", category: "Gram-Positive Coccus" },
  { id: "staphylococcus_aureus_mssa", name: "Staphylococcus aureus (MSSA)", category: "Gram-Positive Coccus" },
  { id: "staphylococcus_aureus_mrsa", name: "Staphylococcus aureus (MRSA)", category: "Gram-Positive Coccus" },
  { id: "streptococcus_agalactiae", name: "Streptococcus agalactiae (Group B)", category: "Gram-Positive Coccus" },
  { id: "enterobacter_cloacae", name: "Enterobacter cloacae", category: "Gram-Negative Bacillus" },
  { id: "citrobacter_freundii", name: "Citrobacter freundii", category: "Gram-Negative Bacillus" },
  { id: "citrobacter_koseri", name: "Citrobacter koseri", category: "Gram-Negative Bacillus" },
  { id: "morganella_morganii", name: "Morganella morganii", category: "Gram-Negative Bacillus" },
  { id: "acinetobacter_baumannii", name: "Acinetobacter baumannii", category: "Gram-Negative Non-Fermenter" },
  { id: "serratia_marcescens", name: "Serratia marcescens", category: "Gram-Negative Bacillus" },
  { id: "candida_albicans", name: "Candida albicans", category: "Yeast / Fungus" },
  { id: "candida_glabrata", name: "Candida glabrata", category: "Yeast / Fungus" },
  { id: "candida_tropicalis", name: "Candida tropicalis", category: "Yeast / Fungus" }
];

// Active databases and template config in memory
let antibioticsDB = [];
let organismsDB = [];
let currentDbSubtab = 'antibiotics';

const DEFAULT_TEMPLATE_CONFIG = {
  unitName: "Bacteriology Unit",
  reportTitle: "2- Urine Culture & Sensitivity:",
  label2a: "2A- The bacterial count is ",
  label2bPrefix: "2B- Culture revealed the growth of ",
  label2bSuffix: ", which is:",
  sensPrefix: "* Sensitivity according to ",
  sensSuffix: " :-",
  colGeneric: "Generic Name (Scientific Name)",
  colTrade: "Trade Name (Commercial Name)",
  secSensitive: "Sensitive to",
  secIntermediate: "Intermediate to",
  secResistant: "Resistant to",
  footnote1: "Commercial names are listed alphabetically according to pharmaceutical Egyptian market, so far.",
  footnote2: "Sensitive antibiotics are listed according to their in-vitro potency on the isolated organism whereas intermediate & resistant antibiotics are listed alphabetically.",
  // Page Margins (Inches)
  topMargin: 1.85,
  bottomMargin: 1.20,
  // Doctor Header (Official Egyptian laboratory stationery)
  showDocHeader: true,
  docHeaderRight1: "مدير فرع منيا القمح",
  docHeaderRight2: "أ.د./ محمد حجاب",
  docHeaderRight3: "أستاذ الطفيليات الطبية",
  docHeaderLeft1: "رئيس مجلس الإدارة",
  docHeaderLeft2: "أ.د./ حسام الشرقاوي",
  docHeaderLeft3: "أستاذ الميكروبيولوجي والمناعة",
  // Signature block & footer (Official Egyptian laboratory stationery)
  medicalDirectorLabel: "Medical Director",
  medicalDirectorName: "D/. Mohamed Hegab",
  unitConsultantLabel: "Unit Consultant",
  unitConsultantName: "Dr. / Hosam Elsharkawy",
  footerAddress: "فرع منيا القمح: شارع سعد زغلول (امام موقف الاتوبيس) - تليفون وفاكس: (+2) 055 3662407 - محمول: (+2) 01065785553"
};

let templateConfig = { ...DEFAULT_TEMPLATE_CONFIG };

function loadTemplateConfig() {
  const saved = localStorage.getItem('bacteriology_template_config');
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (parsed.footnote2 === "Intermediate & resistant antibiotics are listed alphabetically.") {
        parsed.footnote2 = DEFAULT_TEMPLATE_CONFIG.footnote2;
      }
      templateConfig = { ...DEFAULT_TEMPLATE_CONFIG, ...parsed };
    } catch (e) {
      templateConfig = { ...DEFAULT_TEMPLATE_CONFIG };
    }
  } else {
    templateConfig = { ...DEFAULT_TEMPLATE_CONFIG };
  }
}

function saveTemplateConfig() {
  localStorage.setItem('bacteriology_template_config', JSON.stringify(templateConfig));
  syncOfficialPaperPreview();
}

function resetTemplateConfig() {
  templateConfig = { ...DEFAULT_TEMPLATE_CONFIG };
  localStorage.removeItem('bacteriology_template_config');
  syncOfficialPaperPreview();
}

/* Date Helper Functions */
function formatIsoDateToDisplay(isoStr) {
  if (!isoStr) return '';
  if (isoStr.includes('/')) return isoStr;
  const parts = isoStr.split('-');
  if (parts.length === 3) {
    const y = parts[0];
    const m = parseInt(parts[1], 10);
    const d = parseInt(parts[2], 10);
    return `${d}/${m}/${y}`;
  }
  return isoStr;
}

function getTodayIsoDate() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function initDateInputs() {
  const today = getTodayIsoDate();
  const samplingEl = document.getElementById('input-date-sampling');
  const reportEl = document.getElementById('input-date-report');
  if (samplingEl && !samplingEl.value) samplingEl.value = today;
  if (reportEl && !reportEl.value) reportEl.value = today;
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  loadTemplateConfig();
  initDateInputs();
  loadAntibioticsDatabase();
  loadOrganismsDatabase();
  initializeFormRows();
  setupOrganismAutocomplete();
  setupTabNavigation();
  setupActionButtons();
});

/* ----------------------------------------------------
   DATABASE LOADING, LOCALSTORAGE & SYNC
---------------------------------------------------- */
function loadAntibioticsDatabase() {
  // 1. Try LocalStorage first to preserve all user changes
  const saved = localStorage.getItem('bacteriology_antibiotics_db');
  if (saved) {
    try {
      antibioticsDB = JSON.parse(saved);
    } catch (e) {
      antibioticsDB = null;
    }
  }

  // 2. Fall back to the embedded defaults so the page works as a standalone file
  if (!antibioticsDB || !Array.isArray(antibioticsDB) || antibioticsDB.length === 0) {
    antibioticsDB = JSON.parse(JSON.stringify(DEFAULT_ANTIBIOTICS));
    localStorage.setItem('bacteriology_antibiotics_db', JSON.stringify(antibioticsDB));
  } else {
    // Merge any missing default antibiotics so newly added standards are always present
    let updated = false;
    const existingIds = new Set(antibioticsDB.map(a => a.id));
    DEFAULT_ANTIBIOTICS.forEach(def => {
      if (!existingIds.has(def.id)) {
        antibioticsDB.push(def);
        existingIds.add(def.id);
        updated = true;
      }
    });
    if (updated) {
      localStorage.setItem('bacteriology_antibiotics_db', JSON.stringify(antibioticsDB));
    }
  }

  // Auto-heal any misspellings like 'ect' -> 'etc' in cached database
  antibioticsDB.forEach(ab => {
    if (Array.isArray(ab.tradeNames)) {
      ab.tradeNames = ab.tradeNames.map(name => {
        if (typeof name === 'string') {
          return name.replace(/\bect\b/gi, 'etc').replace(/ect\.\.\./gi, 'etc...').replace(/ect\.\.\.\./gi, 'etc...');
        }
        return name;
      });
      ab.tradeNames.sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }));
    }
  });

  updateDatabaseCounters();
  renderDatabaseTable();
}

function saveAntibioticsDatabase() {
  localStorage.setItem('bacteriology_antibiotics_db', JSON.stringify(antibioticsDB));
  updateDatabaseCounters();
  renderDatabaseTable();
}

function loadOrganismsDatabase() {
  const saved = localStorage.getItem('bacteriology_organisms_db');
  if (saved) {
    try {
      organismsDB = JSON.parse(saved);
    } catch (e) {
      organismsDB = null;
    }
  }

  if (!organismsDB || !Array.isArray(organismsDB) || organismsDB.length === 0) {
    organismsDB = JSON.parse(JSON.stringify(DEFAULT_ORGANISMS));
    localStorage.setItem('bacteriology_organisms_db', JSON.stringify(organismsDB));
  }

  organismsDB.sort((a, b) => a.name.localeCompare(b.name));
  updateDatabaseCounters();
  renderOrganismsTable();
}

function saveOrganismsDatabase() {
  localStorage.setItem('bacteriology_organisms_db', JSON.stringify(organismsDB));
  updateDatabaseCounters();
  renderOrganismsTable();
}

function updateDatabaseCounters() {
  const badge = document.getElementById('antibiotic-count-badge');
  if (badge) badge.textContent = antibioticsDB.length;

  const abCountEl = document.getElementById('subtab-ab-count');
  if (abCountEl) abCountEl.textContent = antibioticsDB.length;

  const orgCountEl = document.getElementById('subtab-org-count');
  if (orgCountEl) orgCountEl.textContent = organismsDB.length;
}

function exportDatabaseData() {
  const bundle = {
    appName: "Bacteriology Lab Assistant",
    version: 2,
    exportedAt: new Date().toISOString(),
    antibiotics: antibioticsDB,
    organisms: organismsDB
  };
  const jsonStr = JSON.stringify(bundle, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = buildExportFileName('bacteriology_lab_data', '', '.json');
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast('Laboratory data exported successfully!', 'success');
}

function handleImportDatabase(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = async (e) => {
    try {
      const data = JSON.parse(e.target.result);
      let importedAb = false;
      let importedOrg = false;

      // Format 1: Array of antibiotics (legacy format)
      if (Array.isArray(data) && data.length > 0 && data[0].generic) {
        antibioticsDB = data;
        importedAb = true;
      }
      // Format 2: Combined data bundle object
      else if (typeof data === 'object' && data !== null) {
        if (Array.isArray(data.antibiotics) && data.antibiotics.length > 0) {
          antibioticsDB = data.antibiotics;
          importedAb = true;
        }
        if (Array.isArray(data.organisms) && data.organisms.length > 0) {
          organismsDB = data.organisms;
          importedOrg = true;
        }
      }

      if (importedAb) {
        await saveAntibioticsDatabase();
      }
      if (importedOrg) {
        await saveOrganismsDatabase();
      }

      if (importedAb || importedOrg) {
        updateDatabaseCounters();
        showToast('Laboratory data imported successfully!', 'success');
      } else {
        showToast('Unrecognized data file format', 'error');
      }
    } catch (err) {
      showToast('Error importing file: ' + err.message, 'error');
    }
  };
  reader.readAsText(file);
  event.target.value = '';
}

/* ----------------------------------------------------
   FORM ROW & DATA MANAGEMENT
---------------------------------------------------- */
function initializeFormRows() {
  const sections = ['sensitive', 'intermediate', 'resistant'];
  sections.forEach(sec => {
    const container = document.getElementById(`${sec}-rows`);
    container.innerHTML = '';
    for (let i = 0; i < 2; i++) {
      addAntibioticRow(sec);
    }
  });
}

function addAntibioticRow(section, genericVal = '', tradeVal = '') {
  const container = document.getElementById(`${section}-rows`);
  const rowId = 'row-' + Math.random().toString(36).substr(2, 9);

  const row = document.createElement('div');
  row.className = 'antibiotic-row';
  row.id = rowId;
  row.dataset.section = section;

  row.innerHTML = `
    <!-- Generic Name with Searchable Autocomplete -->
    <div class="autocomplete-wrapper">
      <input type="text" class="input-text row-generic-input" 
             placeholder="Type antibiotic (e.g. L, Cip...)" 
             value="${escapeHtml(genericVal)}"
             autocomplete="off">
      <div class="autocomplete-dropdown"></div>
    </div>

    <!-- Trade Name Auto-filled -->
    <div class="field-group" style="margin: 0;">
      <input type="text" class="input-text row-trade-input" 
             placeholder="Egyptian Trade Name(s) will auto-populate" 
             value="${escapeHtml(tradeVal)}">
    </div>

    <!-- Row Actions -->
    <div class="row-actions">
      <button type="button" class="btn-icon-only" title="Move Up" onclick="moveRow('${rowId}', -1)">↑</button>
      <button type="button" class="btn-icon-only" title="Move Down" onclick="moveRow('${rowId}', 1)">↓</button>
      <button type="button" class="btn-icon-only btn-del" title="Delete Row" onclick="deleteRow('${rowId}')">✕</button>
    </div>
  `;

  container.appendChild(row);
  attachAutocomplete(
    row.querySelector('.row-generic-input'),
    row.querySelector('.row-trade-input'),
    row.querySelector('.autocomplete-dropdown')
  );
}

function deleteRow(rowId) {
  const row = document.getElementById(rowId);
  if (row) {
    const container = row.parentElement;
    row.remove();
    if (container.children.length === 0) {
      addAntibioticRow(container.id.replace('-rows', ''));
    }
  }
}

function moveRow(rowId, direction) {
  const row = document.getElementById(rowId);
  if (!row) return;
  const container = row.parentElement;
  const rows = Array.from(container.children);
  const index = rows.indexOf(row);

  const targetIndex = index + direction;
  if (targetIndex >= 0 && targetIndex < rows.length) {
    if (direction > 0) {
      container.insertBefore(row, rows[targetIndex].nextSibling);
    } else {
      container.insertBefore(row, rows[targetIndex]);
    }
  }
}

function sortSectionAlphabetical(section) {
  const container = document.getElementById(`${section}-rows`);
  const rows = Array.from(container.children);

  rows.sort((a, b) => {
    const textA = (a.querySelector('.row-generic-input').value || '').trim();
    const textB = (b.querySelector('.row-generic-input').value || '').trim();
    if (!textA) return 1;
    if (!textB) return -1;
    return textA.localeCompare(textB);
  });

  rows.forEach(r => container.appendChild(r));
  showToast(`Sorted ${section} section alphabetically A–Z`, 'success');
}

/* ----------------------------------------------------
   SEARCHABLE AUTOCOMPLETE ENGINE
---------------------------------------------------- */
function attachAutocomplete(inputElem, tradeInputElem, dropdownElem) {
  let activeIndex = -1;

  function renderDropdown(matches, query) {
    dropdownElem.innerHTML = '';
    if (matches.length === 0) {
      dropdownElem.innerHTML = '<div style="padding: 0.75rem 1rem; color: #94a3b8; font-size: 0.85rem; text-align: center;">No matching antibiotics found</div>';
      dropdownElem.classList.add('show');
      return;
    }

    matches.forEach((item, index) => {
      const div = document.createElement('div');
      div.className = 'autocomplete-item' + (index === activeIndex ? ' active' : '');

      const highlightedName = highlightMatch(item.generic, query);
      const tradeList = (item.tradeNames || []).join(', ');

      div.innerHTML = `
        <div class="item-main">
          <span class="item-name">${highlightedName}</span>
          <span class="item-category">${escapeHtml(item.category || '')}</span>
        </div>
        <div class="item-trade-preview" title="${escapeHtml(tradeList)}">
          🇪🇬 ${escapeHtml(tradeList || 'No commercial brands listed')}
        </div>
      `;

      div.addEventListener('mousedown', (e) => {
        e.preventDefault();
        selectAntibiotic(item);
      });

      dropdownElem.appendChild(div);
    });

    dropdownElem.classList.add('show');
  }

  function selectAntibiotic(item) {
    inputElem.value = item.generic;
    // Auto-populate Egyptian trade names sorted alphabetically
    const sortedTrades = [...(item.tradeNames || [])].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }));
    tradeInputElem.value = sortedTrades.join(', ');
    dropdownElem.classList.remove('show');
    activeIndex = -1;
  }

  function triggerSearch() {
    const query = inputElem.value.trim().toLowerCase();
    activeIndex = -1;

    let matches = [];
    if (!query) {
      // If empty, show all antibiotics sorted alphabetically
      matches = [...antibioticsDB].sort((a, b) => a.generic.localeCompare(b.generic));
    } else {
      const prefixGeneric = [];
      const wordGeneric = [];
      const prefixTrade = [];
      const substringGeneric = [];
      const otherMatches = [];

      antibioticsDB.forEach(ab => {
        const genLower = ab.generic.toLowerCase();
        const trades = (ab.tradeNames || []).map(t => t.toLowerCase());
        const aliases = (ab.aliases || []).map(a => a.toLowerCase());

        // 1. Generic starts with query (e.g. "cip" -> Ciprofloxacin)
        if (genLower.startsWith(query)) {
          prefixGeneric.push(ab);
        }
        // 2. Word boundary in generic (e.g. "/sul" in Ampicillin/Sulbactam, " sul" in Co-amoxiclav)
        else if (genLower.includes('/' + query) || genLower.includes(' ' + query) || genLower.includes('(' + query) || genLower.includes('-' + query)) {
          wordGeneric.push(ab);
        }
        // 3. Any commercial brand/trade name starts with query (e.g. "sep" -> Septazol under Trimethoprim)
        else if (trades.some(t => t.startsWith(query)) || aliases.some(a => a.startsWith(query))) {
          prefixTrade.push(ab);
        }
        // 4. Substring in generic
        else if (genLower.includes(query)) {
          substringGeneric.push(ab);
        }
        // 5. Substring in trade names or aliases
        else if (trades.some(t => t.includes(query)) || aliases.some(a => a.includes(query))) {
          otherMatches.push(ab);
        }
      });

      // No cap! Return all matches so user can scroll through the entire list
      matches = [...prefixGeneric, ...wordGeneric, ...prefixTrade, ...substringGeneric, ...otherMatches];
    }

    renderDropdown(matches, query);
  }

  inputElem.addEventListener('input', triggerSearch);
  inputElem.addEventListener('focus', triggerSearch);
  inputElem.addEventListener('click', triggerSearch);

  inputElem.addEventListener('keydown', (e) => {
    const items = dropdownElem.querySelectorAll('.autocomplete-item');
    if (!dropdownElem.classList.contains('show') || items.length === 0) {
      if (e.key === 'ArrowDown') {
        triggerSearch();
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      activeIndex = (activeIndex + 1) % items.length;
      updateActiveItem(items);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      activeIndex = (activeIndex - 1 + items.length) % items.length;
      updateActiveItem(items);
    } else if (e.key === 'Enter') {
      if (activeIndex >= 0 && activeIndex < items.length) {
        e.preventDefault();
        items[activeIndex].dispatchEvent(new MouseEvent('mousedown'));
      }
    } else if (e.key === 'Escape') {
      dropdownElem.classList.remove('show');
      activeIndex = -1;
    }
  });

  function updateActiveItem(items) {
    items.forEach((it, idx) => {
      if (idx === activeIndex) {
        it.classList.add('active');
        it.scrollIntoView({ block: 'nearest' });
      } else {
        it.classList.remove('active');
      }
    });
  }

  inputElem.addEventListener('blur', () => {
    setTimeout(() => dropdownElem.classList.remove('show'), 200);
  });
}

function setupOrganismAutocomplete() {
  const input = document.getElementById('input-organism');
  const dropdown = document.getElementById('organism-dropdown');
  if (!input || !dropdown) return;
  let activeIndex = -1;

  function renderOrgDropdown(matches, query) {
    dropdown.innerHTML = '';
    if (matches.length === 0) {
      dropdown.innerHTML = '<div style="padding: 0.75rem 1rem; color: #94a3b8; font-size: 0.85rem; text-align: center;">No matching organisms found</div>';
      dropdown.classList.add('show');
      return;
    }

    matches.forEach((org, idx) => {
      const div = document.createElement('div');
      div.className = 'autocomplete-item' + (idx === activeIndex ? ' active' : '');
      div.innerHTML = `
        <div class="item-main">
          <span class="item-name" style="font-style: italic;">${highlightMatch(org.name, query)}</span>
          ${org.category ? `<span class="item-category">${escapeHtml(org.category)}</span>` : ''}
        </div>
      `;
      div.addEventListener('mousedown', (e) => {
        e.preventDefault();
        input.value = org.name;
        dropdown.classList.remove('show');
      });
      dropdown.appendChild(div);
    });

    dropdown.classList.add('show');
  }

  function triggerOrgSearch() {
    const query = input.value.trim().toLowerCase();
    activeIndex = -1;

    let matches = [];
    if (!query) {
      matches = [...organismsDB].sort((a, b) => a.name.localeCompare(b.name));
    } else {
      const prefixMatches = [];
      const wordMatches = [];
      const substringMatches = [];
      const categoryMatches = [];

      (organismsDB || []).forEach(org => {
        const nameLower = org.name.toLowerCase();
        const catLower = (org.category || '').toLowerCase();

        if (nameLower.startsWith(query)) {
          prefixMatches.push(org);
        } else if (nameLower.includes(' ' + query) || nameLower.includes('.' + query) || nameLower.includes('(' + query)) {
          wordMatches.push(org);
        } else if (nameLower.includes(query)) {
          substringMatches.push(org);
        } else if (catLower.includes(query)) {
          categoryMatches.push(org);
        }
      });

      // No cap! Return all matches
      matches = [...prefixMatches, ...wordMatches, ...substringMatches, ...categoryMatches];
    }

    renderOrgDropdown(matches, query);
  }

  input.addEventListener('input', triggerOrgSearch);
  input.addEventListener('focus', triggerOrgSearch);
  input.addEventListener('click', triggerOrgSearch);

  input.addEventListener('keydown', (e) => {
    const items = dropdown.querySelectorAll('.autocomplete-item');
    if (!dropdown.classList.contains('show') || items.length === 0) {
      if (e.key === 'ArrowDown') {
        triggerOrgSearch();
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      activeIndex = (activeIndex + 1) % items.length;
      items.forEach((it, i) => {
        it.classList.toggle('active', i === activeIndex);
        if (i === activeIndex) it.scrollIntoView({ block: 'nearest' });
      });
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      activeIndex = (activeIndex - 1 + items.length) % items.length;
      items.forEach((it, i) => {
        it.classList.toggle('active', i === activeIndex);
        if (i === activeIndex) it.scrollIntoView({ block: 'nearest' });
      });
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      e.preventDefault();
      items[activeIndex].dispatchEvent(new MouseEvent('mousedown'));
    } else if (e.key === 'Escape') {
      dropdown.classList.remove('show');
    }
  });

  input.addEventListener('blur', () => {
    setTimeout(() => dropdown.classList.remove('show'), 200);
  });
}

/* ----------------------------------------------------
   REPORT DATA EXTRACTION
---------------------------------------------------- */
function getReportData() {
  const bacterialCount = document.getElementById('input-bacterial-count').value.trim();
  const bacteriaName = document.getElementById('input-organism').value.trim();
  const sensitivityStandard = document.getElementById('input-standard').value.trim();
  const commentInput = document.getElementById('input-comment');
  const comment = commentInput ? commentInput.value.trim() : '';
  // Patient Information (Section 2)
  const patientTitle = document.getElementById('input-patient-title')?.value || '';
  const patientNameRaw = document.getElementById('input-patient-name')?.value.trim() || '';
  let patientFullName = patientNameRaw;
  if (patientTitle) {
    patientFullName = patientTitle.endsWith('/') ? `${patientTitle} ${patientNameRaw}`.trim() : `${patientTitle} ${patientNameRaw}`.trim();
  }

  const doctorTitle = document.getElementById('input-doctor-title')?.value || '';
  const doctorNameRaw = document.getElementById('input-doctor-name')?.value.trim() || '';
  let referredBy = doctorNameRaw;
  if (doctorTitle) {
    referredBy = doctorNameRaw ? (doctorTitle.endsWith('/') ? `${doctorTitle} ${doctorNameRaw}` : `${doctorTitle} ${doctorNameRaw}`) : doctorTitle;
  }

  const labCode = document.getElementById('input-lab-code')?.value.trim() || '';
  const patientAge = document.getElementById('input-patient-age')?.value.trim() || '';
  const patientAgeUnit = document.getElementById('input-patient-age-unit')?.value || 'Years';
  const patientSex = document.getElementById('input-patient-sex')?.value || 'Female';
  
  let ageAndSex = '';
  if (patientAge && patientSex) {
    ageAndSex = `${patientAge} ${patientAgeUnit}, ${patientSex}`;
  } else if (patientAge) {
    ageAndSex = `${patientAge} ${patientAgeUnit}`;
  } else if (patientSex) {
    ageAndSex = patientSex;
  }

  const dateSamplingRaw = document.getElementById('input-date-sampling')?.value || '';
  const dateReportRaw = document.getElementById('input-date-report')?.value || '';
  const dateSampling = formatIsoDateToDisplay(dateSamplingRaw);
  const dateReport = formatIsoDateToDisplay(dateReportRaw);

  function extractSection(section) {
    const rows = document.querySelectorAll(`#${section}-rows .antibiotic-row`);
    const list = [];
    rows.forEach(r => {
      const generic = r.querySelector('.row-generic-input').value.trim();
      const trade = r.querySelector('.row-trade-input').value.trim();
      // Omit empty cells by default
      if (generic) {
        list.push({ rowId: r.id, generic, trade });
      }
    });
    return list;
  }

  return {
    template_config: templateConfig,
    patient: {
      title: patientTitle,
      name: patientNameRaw,
      fullName: patientFullName,
      doctorTitle: doctorTitle,
      doctorName: doctorNameRaw,
      referredBy: referredBy,
      labCode: labCode,
      age: patientAge,
      ageUnit: patientAgeUnit,
      sex: patientSex,
      ageAndSex: ageAndSex,
      dateSamplingRaw: dateSamplingRaw,
      dateReportRaw: dateReportRaw,
      dateSampling: dateSampling,
      dateReport: dateReport
    },
    bacterial_count: bacterialCount,
    bacteria_name: bacteriaName,
    sensitivity_standard: sensitivityStandard,
    comment: comment,
    sensitive: extractSection('sensitive'),
    intermediate: extractSection('intermediate'),
    resistant: extractSection('resistant')
  };
}

function parseBacterialCountTokens(text) {
  if (!text) return [];
  let normalized = text
    .replace(/10\^([0-9]+)/g, '10__SUP__$1__END__')
    .replace(/10([⁴⁵⁶⁷⁸⁹])/g, (m, sup) => {
      const map = { '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9' };
      return '10__SUP__' + map[sup] + '__END__';
    })
    .replace(/(^|[\s><~])10([456789])(?=[\s,/.)-]|$)/g, '$110__SUP__$2__END__');

  const tokens = [];
  const parts = normalized.split(/(__SUP__[0-9]+__END__)/g);
  for (const part of parts) {
    if (part.startsWith('__SUP__') && part.endsWith('__END__')) {
      const exp = part.slice(7, -7);
      tokens.push({ text: exp, sup: true });
    } else if (part.length > 0) {
      tokens.push({ text: part, sup: false });
    }
  }
  return tokens;
}

function formatBacterialCountHtml(text) {
  const tokens = parseBacterialCountTokens(text);
  if (!tokens.length) return '';
  return tokens.map(tok => {
    const escaped = escapeHtml(tok.text);
    return tok.sup ? `<sup>${escaped}</sup>` : escaped;
  }).join('');
}

/* ----------------------------------------------------
   OFFICIAL PAPER PREVIEW & PRINT SYNCING
   Matches the official paper report layout
---------------------------------------------------- */
function syncOfficialPaperPreview() {
  const data = getReportData();

  const topMarginVal = templateConfig.topMargin !== undefined ? templateConfig.topMargin : DEFAULT_TEMPLATE_CONFIG.topMargin;
  const bottomMarginVal = templateConfig.bottomMargin !== undefined ? templateConfig.bottomMargin : DEFAULT_TEMPLATE_CONFIG.bottomMargin;
  const previewSheet = document.getElementById('official-paper-sheet') || document.getElementById('preview-sheet');
  if (previewSheet) {
    previewSheet.style.paddingTop = `${topMarginVal}in`;
    previewSheet.style.paddingBottom = `${bottomMarginVal}in`;
  }
  let dynStyle = document.getElementById('dynamic-print-page-style');
  if (!dynStyle) {
    dynStyle = document.createElement('style');
    dynStyle.id = 'dynamic-print-page-style';
    document.head.appendChild(dynStyle);
  }
  const printableHeight = Math.max(7.0, (11.693 - topMarginVal - bottomMarginVal).toFixed(2));
  dynStyle.textContent = `@media print { @page { margin-top: ${topMarginVal}in !important; margin-bottom: ${bottomMarginVal}in !important; } #print-sheet { min-height: ${printableHeight}in !important; } }`;

  function updateSheet(prefix) {
    // 0. Top Doctor Header (Stationery)
    const docHeaderEl = document.getElementById(`${prefix}-doctor-header`);
    const docDividerEl = document.getElementById(`${prefix}-doc-divider`);
    const showHeader = templateConfig.showDocHeader !== false;

    if (docHeaderEl && docDividerEl) {
      if (showHeader) {
        docHeaderEl.style.display = 'flex';
        docDividerEl.style.display = 'block';
        const r1 = document.getElementById(`${prefix}-doc-right-1`);
        const r2 = document.getElementById(`${prefix}-doc-right-2`);
        const r3 = document.getElementById(`${prefix}-doc-right-3`);
        const l1 = document.getElementById(`${prefix}-doc-left-1`);
        const l2 = document.getElementById(`${prefix}-doc-left-2`);
        const l3 = document.getElementById(`${prefix}-doc-left-3`);
        if (r1) r1.textContent = templateConfig.docHeaderRight1 || '';
        if (r2) r2.textContent = templateConfig.docHeaderRight2 || '';
        if (r3) r3.textContent = templateConfig.docHeaderRight3 || '';
        if (l1) l1.textContent = templateConfig.docHeaderLeft1 || '';
        if (l2) l2.textContent = templateConfig.docHeaderLeft2 || '';
        if (l3) l3.textContent = templateConfig.docHeaderLeft3 || '';
      } else {
        docHeaderEl.style.display = 'none';
        docDividerEl.style.display = 'none';
      }
    }

    // 0b. Patient Information (Section 2)
    const elName = document.getElementById(`${prefix}-patient-name-val`);
    if (elName) elName.textContent = data.patient.fullName || '';

    const elRef = document.getElementById(`${prefix}-patient-referred-val`);
    if (elRef) elRef.textContent = data.patient.referredBy || '';

    const elLab = document.getElementById(`${prefix}-patient-labcode-val`);
    if (elLab) elLab.textContent = data.patient.labCode || '';

    const elAgeSex = document.getElementById(`${prefix}-patient-agesex-val`);
    if (elAgeSex) elAgeSex.textContent = data.patient.ageAndSex || '';

    const elDateSamp = document.getElementById(`${prefix}-patient-datesampling-val`);
    if (elDateSamp) elDateSamp.textContent = data.patient.dateSampling || '';

    const elDateRep = document.getElementById(`${prefix}-patient-datereport-val`);
    if (elDateRep) elDateRep.textContent = data.patient.dateReport || '';

    // Header Unit Title: Always render clean compact text box with white background
    const customHeaderEl = document.getElementById(`${prefix}-header-unit-custom`);
    const headerImgEl = document.getElementById(`${prefix}-header-img`);
    if (headerImgEl) headerImgEl.style.display = 'none';
    if (customHeaderEl) {
      customHeaderEl.textContent = (templateConfig.unitName && templateConfig.unitName.trim()) || "Bacteriology Unit";
      customHeaderEl.style.display = 'inline-block';
    }

    // Title
    const titleEl = document.getElementById(`${prefix}-official-title`);
    if (titleEl) titleEl.textContent = templateConfig.reportTitle;

    // 2A line labels and values
    const lbl2a = document.getElementById(`${prefix}-lbl-2a`);
    if (lbl2a) lbl2a.textContent = templateConfig.label2a;

    const countValEl = document.getElementById(`${prefix}-count-val`);
    if (countValEl) {
      const countText = data.bacterial_count || '>105 organisms/ml of the same species';
      countValEl.innerHTML = formatBacterialCountHtml(countText);
    }

    // 2B line labels and organism
    const lbl2bPre = document.getElementById(`${prefix}-lbl-2b-prefix`);
    if (lbl2bPre) lbl2bPre.textContent = templateConfig.label2bPrefix;
    const lbl2bSuf = document.getElementById(`${prefix}-lbl-2b-suffix`);
    if (lbl2bSuf) lbl2bSuf.textContent = templateConfig.label2bSuffix;

    const elOrg = document.getElementById(`${prefix}-organism`);
    if (elOrg) {
      elOrg.textContent = data.bacteria_name || '______________';
    }

    // Sensitivity line
    const elStdLine = document.getElementById(`${prefix}-line-sensitivity`);
    const lblSensPre = document.getElementById(`${prefix}-lbl-sens-prefix`);
    if (lblSensPre) lblSensPre.textContent = templateConfig.sensPrefix;
    const lblSensSuf = document.getElementById(`${prefix}-lbl-sens-suffix`);
    if (lblSensSuf) lblSensSuf.textContent = templateConfig.sensSuffix;

    const elStd = document.getElementById(`${prefix}-standard`);
    if (data.sensitivity_standard && data.sensitivity_standard.trim()) {
      if (elStdLine) elStdLine.style.display = 'block';
      if (elStd) elStd.textContent = data.sensitivity_standard.trim();
    } else {
      if (elStdLine) elStdLine.style.display = 'none';
    }

    // Column headers
    const colGen = document.getElementById(`${prefix}-col-generic`);
    if (colGen) colGen.innerHTML = formatColumnHeader(templateConfig.colGeneric);
    const colTr = document.getElementById(`${prefix}-col-trade`);
    if (colTr) colTr.innerHTML = formatColumnHeader(templateConfig.colTrade);

    // Section row headers
    const lblSens = document.getElementById(`${prefix}-lbl-sensitive`);
    if (lblSens) lblSens.querySelector('span').textContent = templateConfig.secSensitive;
    const lblInter = document.getElementById(`${prefix}-lbl-intermediate`);
    if (lblInter) lblInter.querySelector('span').textContent = templateConfig.secIntermediate;
    const lblRes = document.getElementById(`${prefix}-lbl-resistant`);
    if (lblRes) lblRes.querySelector('span').textContent = templateConfig.secResistant;

    // Table sections: ONLY render non-empty rows, exactly matching table columns
    function renderSectionRows(tbodyId, items) {
      const tbody = document.getElementById(tbodyId);
      if (!tbody) return;
      tbody.innerHTML = '';

      (items || []).forEach(item => {
        if (item.generic && item.generic.trim()) {
          const tr = document.createElement('tr');
          tr.className = 'data-row';
          tr.innerHTML = `
            <td class="cell-generic">${escapeHtml(item.generic)}</td>
            <td class="cell-trade">${escapeHtml(item.trade || '')}</td>
          `;
          tbody.appendChild(tr);
        }
      });
    }

    renderSectionRows(`${prefix}-sensitive-body`, data.sensitive);
    renderSectionRows(`${prefix}-intermediate-body`, data.intermediate);
    renderSectionRows(`${prefix}-resistant-body`, data.resistant);

    // Footnotes: Use templateConfig footnotes
    const fn1 = document.getElementById(`${prefix}-fn-1`);
    if (fn1) fn1.innerHTML = `<strong>N.B.: 1– </strong>${escapeHtml(templateConfig.footnote1)}`;
    const fn2 = document.getElementById(`${prefix}-fn-2`);
    if (fn2) fn2.innerHTML = `2– ${escapeHtml(templateConfig.footnote2)}`;

    // Signature block & footer address
    const mdLabelEl = document.getElementById(`${prefix}-md-label`);
    if (mdLabelEl) mdLabelEl.textContent = templateConfig.medicalDirectorLabel;
    const mdNameEl = document.getElementById(`${prefix}-md-name`);
    if (mdNameEl) mdNameEl.textContent = templateConfig.medicalDirectorName;
    const ucLabelEl = document.getElementById(`${prefix}-uc-label`);
    if (ucLabelEl) ucLabelEl.textContent = templateConfig.unitConsultantLabel;
    const ucNameEl = document.getElementById(`${prefix}-uc-name`);
    if (ucNameEl) ucNameEl.textContent = templateConfig.unitConsultantName;
    const footerAddrEl = document.getElementById(`${prefix}-footer-address`);
    if (footerAddrEl) footerAddrEl.innerHTML = isolatePhoneNumbers(templateConfig.footerAddress);

    // Comment
    const commentBox = document.getElementById(`${prefix}-comment-container`);
    const commentTextEl = document.getElementById(`${prefix}-comment-text`);
    if (commentBox && commentTextEl) {
      if (data.comment && data.comment.trim()) {
        commentBox.style.display = 'block';
        commentTextEl.textContent = data.comment.trim();
      } else {
        commentBox.style.display = 'none';
        commentTextEl.textContent = '';
      }
    }
  }

  updateSheet('preview');
  updateSheet('print');
}

/* ----------------------------------------------------
   TEMPLATE CUSTOMIZATION MODAL HANDLERS
---------------------------------------------------- */
function openTemplateModal() {
  loadTemplateConfig();
  // Doctor Header
  const chkDocHeader = document.getElementById('tpl-show-doc-header');
  if (chkDocHeader) chkDocHeader.checked = templateConfig.showDocHeader !== false;
  const topMarEl = document.getElementById('tpl-top-margin');
  if (topMarEl) topMarEl.value = templateConfig.topMargin !== undefined ? templateConfig.topMargin : DEFAULT_TEMPLATE_CONFIG.topMargin;
  const bottomMarEl = document.getElementById('tpl-bottom-margin');
  if (bottomMarEl) bottomMarEl.value = templateConfig.bottomMargin !== undefined ? templateConfig.bottomMargin : DEFAULT_TEMPLATE_CONFIG.bottomMargin;
  const r1 = document.getElementById('tpl-doc-right-1');
  const r2 = document.getElementById('tpl-doc-right-2');
  const r3 = document.getElementById('tpl-doc-right-3');
  const l1 = document.getElementById('tpl-doc-left-1');
  const l2 = document.getElementById('tpl-doc-left-2');
  const l3 = document.getElementById('tpl-doc-left-3');
  if (r1) r1.value = templateConfig.docHeaderRight1 || '';
  if (r2) r2.value = templateConfig.docHeaderRight2 || '';
  if (r3) r3.value = templateConfig.docHeaderRight3 || '';
  if (l1) l1.value = templateConfig.docHeaderLeft1 || '';
  if (l2) l2.value = templateConfig.docHeaderLeft2 || '';
  if (l3) l3.value = templateConfig.docHeaderLeft3 || '';

  // Document labels
  document.getElementById('tpl-unit-name').value = templateConfig.unitName || '';
  document.getElementById('tpl-report-title').value = templateConfig.reportTitle || '';
  document.getElementById('tpl-label-2a').value = templateConfig.label2a || '';
  document.getElementById('tpl-label-2b-prefix').value = templateConfig.label2bPrefix || '';
  document.getElementById('tpl-label-2b-suffix').value = templateConfig.label2bSuffix || '';
  document.getElementById('tpl-sens-prefix').value = templateConfig.sensPrefix || '';
  document.getElementById('tpl-col-generic').value = templateConfig.colGeneric || '';
  document.getElementById('tpl-col-trade').value = templateConfig.colTrade || '';
  document.getElementById('tpl-sec-sensitive').value = templateConfig.secSensitive || '';
  document.getElementById('tpl-sec-intermediate').value = templateConfig.secIntermediate || '';
  document.getElementById('tpl-sec-resistant').value = templateConfig.secResistant || '';
  document.getElementById('tpl-footnote-1').value = templateConfig.footnote1 || '';
  document.getElementById('tpl-footnote-2').value = templateConfig.footnote2 || '';

  // Signature block & footer
  document.getElementById('tpl-md-label').value = templateConfig.medicalDirectorLabel || '';
  document.getElementById('tpl-md-name').value = templateConfig.medicalDirectorName || '';
  document.getElementById('tpl-uc-label').value = templateConfig.unitConsultantLabel || '';
  document.getElementById('tpl-uc-name').value = templateConfig.unitConsultantName || '';
  document.getElementById('tpl-footer-address').value = templateConfig.footerAddress || '';

  document.getElementById('template-modal').style.display = 'flex';
}

function closeTemplateModal() {
  document.getElementById('template-modal').style.display = 'none';
}

function handleSaveTemplate(e) {
  e.preventDefault();
  const chkDocHeader = document.getElementById('tpl-show-doc-header');
  const topMarInput = document.getElementById('tpl-top-margin');
  const bottomMarInput = document.getElementById('tpl-bottom-margin');
  const parsedTopMar = topMarInput ? parseFloat(topMarInput.value) : NaN;
  const parsedBottomMar = bottomMarInput ? parseFloat(bottomMarInput.value) : NaN;
  templateConfig = {
    unitName: document.getElementById('tpl-unit-name').value.trim() || DEFAULT_TEMPLATE_CONFIG.unitName,
    reportTitle: document.getElementById('tpl-report-title').value.trim() || DEFAULT_TEMPLATE_CONFIG.reportTitle,
    label2a: document.getElementById('tpl-label-2a').value || DEFAULT_TEMPLATE_CONFIG.label2a,
    label2bPrefix: document.getElementById('tpl-label-2b-prefix').value || DEFAULT_TEMPLATE_CONFIG.label2bPrefix,
    label2bSuffix: document.getElementById('tpl-label-2b-suffix').value || DEFAULT_TEMPLATE_CONFIG.label2bSuffix,
    sensPrefix: document.getElementById('tpl-sens-prefix').value || DEFAULT_TEMPLATE_CONFIG.sensPrefix,
    sensSuffix: DEFAULT_TEMPLATE_CONFIG.sensSuffix,
    colGeneric: document.getElementById('tpl-col-generic').value.trim() || DEFAULT_TEMPLATE_CONFIG.colGeneric,
    colTrade: document.getElementById('tpl-col-trade').value.trim() || DEFAULT_TEMPLATE_CONFIG.colTrade,
    secSensitive: document.getElementById('tpl-sec-sensitive').value.trim() || DEFAULT_TEMPLATE_CONFIG.secSensitive,
    secIntermediate: document.getElementById('tpl-sec-intermediate').value.trim() || DEFAULT_TEMPLATE_CONFIG.secIntermediate,
    secResistant: document.getElementById('tpl-sec-resistant').value.trim() || DEFAULT_TEMPLATE_CONFIG.secResistant,
    footnote1: document.getElementById('tpl-footnote-1').value.trim() || DEFAULT_TEMPLATE_CONFIG.footnote1,
    footnote2: document.getElementById('tpl-footnote-2').value.trim() || DEFAULT_TEMPLATE_CONFIG.footnote2,
    // Page Margins
    topMargin: !isNaN(parsedTopMar) && parsedTopMar > 0 ? parsedTopMar : DEFAULT_TEMPLATE_CONFIG.topMargin,
    bottomMargin: !isNaN(parsedBottomMar) && parsedBottomMar > 0 ? parsedBottomMar : DEFAULT_TEMPLATE_CONFIG.bottomMargin,
    // Doctor Header
    showDocHeader: chkDocHeader ? chkDocHeader.checked : DEFAULT_TEMPLATE_CONFIG.showDocHeader,
    docHeaderRight1: document.getElementById('tpl-doc-right-1')?.value.trim() || DEFAULT_TEMPLATE_CONFIG.docHeaderRight1,
    docHeaderRight2: document.getElementById('tpl-doc-right-2')?.value.trim() || DEFAULT_TEMPLATE_CONFIG.docHeaderRight2,
    docHeaderRight3: document.getElementById('tpl-doc-right-3')?.value.trim() || DEFAULT_TEMPLATE_CONFIG.docHeaderRight3,
    docHeaderLeft1: document.getElementById('tpl-doc-left-1')?.value.trim() || DEFAULT_TEMPLATE_CONFIG.docHeaderLeft1,
    docHeaderLeft2: document.getElementById('tpl-doc-left-2')?.value.trim() || DEFAULT_TEMPLATE_CONFIG.docHeaderLeft2,
    docHeaderLeft3: document.getElementById('tpl-doc-left-3')?.value.trim() || DEFAULT_TEMPLATE_CONFIG.docHeaderLeft3,
    // Signature block & footer
    medicalDirectorLabel: document.getElementById('tpl-md-label')?.value.trim() || DEFAULT_TEMPLATE_CONFIG.medicalDirectorLabel,
    medicalDirectorName: document.getElementById('tpl-md-name')?.value.trim() || DEFAULT_TEMPLATE_CONFIG.medicalDirectorName,
    unitConsultantLabel: document.getElementById('tpl-uc-label')?.value.trim() || DEFAULT_TEMPLATE_CONFIG.unitConsultantLabel,
    unitConsultantName: document.getElementById('tpl-uc-name')?.value.trim() || DEFAULT_TEMPLATE_CONFIG.unitConsultantName,
    footerAddress: document.getElementById('tpl-footer-address')?.value.trim() || DEFAULT_TEMPLATE_CONFIG.footerAddress
  };

  saveTemplateConfig();
  closeTemplateModal();
  showToast('Template configuration saved!', 'success');
}

function handleRestoreDefaultTemplate() {
  if (confirm('Restore all template labels, headings, and footnotes to the default Egyptian laboratory standard?')) {
    resetTemplateConfig();
    closeTemplateModal();
    showToast('Template restored to default', 'info');
  }
}

function exportTemplateData() {
  const bundle = {
    appName: "Bacteriology Lab Assistant",
    type: "template_config",
    version: 1,
    exportedAt: new Date().toISOString(),
    templateConfig
  };
  const jsonStr = JSON.stringify(bundle, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = buildExportFileName('bacteriology_report_template', '', '.json');
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast('Template exported successfully!', 'success');
}

function handleImportTemplate(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const data = JSON.parse(e.target.result);
      const imported = (data && typeof data === 'object' && data.templateConfig) ? data.templateConfig : data;
      if (!imported || typeof imported !== 'object') {
        showToast('Unrecognized template file format', 'error');
        return;
      }
      templateConfig = { ...DEFAULT_TEMPLATE_CONFIG, ...imported };
      saveTemplateConfig();
      openTemplateModal();
      showToast('Template imported successfully!', 'success');
    } catch (err) {
      showToast('Error importing template: ' + err.message, 'error');
    }
  };
  reader.readAsText(file);
}

/* ----------------------------------------------------
   WORD (.docx) GENERATION (100% Client-Side In-Browser)
---------------------------------------------------- */
function handleExportDocx() {
  const data = getReportData();
  showToast('Generating official Word document (.docx)...', 'info');

  try {
    if (typeof window.generateDocxClientSide !== 'function') throw new Error('Word export is unavailable');
    const blob = window.generateDocxClientSide(data);
    triggerDownload(blob, data.patient);
    showToast('Word document downloaded successfully!', 'success');
  } catch (err) {
    console.error('Docx generation error:', err);
    showToast('Export error: ' + err.message, 'error');
  }
}

function triggerDownload(blob, patient) {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const p = patient || {};
  a.download = buildExportFileName('Bacteriology_Report', p.name, '.docx', p.dateReportRaw);
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(url);
}

/* ----------------------------------------------------
   ANTIBIOTICS DATABASE MANAGER (TAB 3)
---------------------------------------------------- */
function renderDatabaseTable(filterQuery = '') {
  const tbody = document.getElementById('db-table-body');
  if (!tbody) return;
  tbody.innerHTML = '';

  const query = filterQuery.toLowerCase().trim();
  const filtered = antibioticsDB.filter(ab => {
    if (!query) return true;
    if (ab.generic.toLowerCase().includes(query)) return true;
    if ((ab.category || '').toLowerCase().includes(query)) return true;
    return (ab.tradeNames || []).some(t => t.toLowerCase().includes(query));
  });

  filtered.forEach(ab => {
    const tr = document.createElement('tr');
    const tradeHtml = (ab.tradeNames || []).map(t => `<span class="db-trade-tag">${escapeHtml(t)}</span>`).join(' ');

    tr.innerHTML = `
      <td><strong>${escapeHtml(ab.generic)}</strong></td>
      <td><span class="badge" style="background: #f1f5f9; color: #475569;">${escapeHtml(ab.category || 'General')}</span></td>
      <td><div class="db-trade-tags">${tradeHtml || '<span style="color: #94a3b8;">No brands listed</span>'}</div></td>
      <td style="text-align: right;">
        <button type="button" class="btn-icon-only btn-edit" title="Edit">✏️</button>
        <button type="button" class="btn-icon-only btn-del" title="Delete">🗑️</button>
      </td>
    `;
    tr.querySelector('.btn-edit').addEventListener('click', () => openEditAntibioticModal(ab.id));
    tr.querySelector('.btn-del').addEventListener('click', () => deleteAntibiotic(ab.id));
    tbody.appendChild(tr);
  });
}

function filterAntibioticsTable(query) {
  renderDatabaseTable(query);
}

function openAddAntibioticModal() {
  document.getElementById('modal-title').textContent = 'Add New Antibiotic';
  document.getElementById('modal-antibiotic-id').value = '';
  document.getElementById('modal-generic').value = '';
  document.getElementById('modal-category').value = '';
  document.getElementById('modal-trade-names').value = '';
  document.getElementById('antibiotic-modal').style.display = 'flex';
}

function openEditAntibioticModal(id) {
  const ab = antibioticsDB.find(x => x.id === id);
  if (!ab) return;

  document.getElementById('modal-title').textContent = 'Edit Antibiotic';
  document.getElementById('modal-antibiotic-id').value = ab.id;
  document.getElementById('modal-generic').value = ab.generic;
  document.getElementById('modal-category').value = ab.category || '';
  document.getElementById('modal-trade-names').value = (ab.tradeNames || []).join(', ');
  document.getElementById('antibiotic-modal').style.display = 'flex';
}

function closeAntibioticModal() {
  document.getElementById('antibiotic-modal').style.display = 'none';
}

async function handleSaveAntibiotic(e) {
  e.preventDefault();
  const id = document.getElementById('modal-antibiotic-id').value;
  const generic = document.getElementById('modal-generic').value.trim();
  const category = document.getElementById('modal-category').value.trim();
  const tradeInput = document.getElementById('modal-trade-names').value.trim();

  // Split and sort alphabetically
  const tradeNames = tradeInput.split(',')
    .map(t => t.trim())
    .filter(t => t.length > 0)
    .sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }));

  if (id) {
    const ab = antibioticsDB.find(x => x.id === id);
    if (ab) {
      ab.generic = generic;
      ab.category = category;
      ab.tradeNames = tradeNames;
    }
  } else {
    const newId = generic.toLowerCase().replace(/[^a-z0-9]/g, '_');
    antibioticsDB.push({
      id: newId,
      generic,
      category,
      aliases: [generic],
      tradeNames
    });
  }

  antibioticsDB.sort((a, b) => a.generic.localeCompare(b.generic));

  await saveAntibioticsDatabase();
  closeAntibioticModal();
  showToast('Antibiotic saved to database!', 'success');
}

async function deleteAntibiotic(id) {
  const ab = antibioticsDB.find(x => x.id === id);
  if (!ab) return;
  if (confirm(`Are you sure you want to delete ${ab.generic}?`)) {
    antibioticsDB = antibioticsDB.filter(x => x.id !== id);
    await saveAntibioticsDatabase();
    showToast(`${ab.generic} removed from database`, 'info');
  }
}

async function resetDatabaseToDefault() {
  if (confirm('Reset entire laboratory database (both antibiotics and organisms) to defaults? Custom entries will be restored.')) {
    antibioticsDB = JSON.parse(JSON.stringify(DEFAULT_ANTIBIOTICS));
    organismsDB = JSON.parse(JSON.stringify(DEFAULT_ORGANISMS));
    await Promise.all([saveAntibioticsDatabase(), saveOrganismsDatabase()]);
    showToast('Database reset to defaults', 'success');
  }
}

/* ----------------------------------------------------
   SUBTAB NAVIGATION (ANTIBIOTICS / ORGANISMS)
---------------------------------------------------- */
function switchDbSubtab(subtab) {
  currentDbSubtab = subtab;
  const btnAb = document.getElementById('subtab-btn-antibiotics');
  const btnOrg = document.getElementById('subtab-btn-organisms');
  const viewAb = document.getElementById('db-antibiotics-view');
  const viewOrg = document.getElementById('db-organisms-view');
  const addBtn = document.getElementById('btn-add-db-item');

  if (subtab === 'antibiotics') {
    if (btnAb) btnAb.classList.add('active');
    if (btnOrg) btnOrg.classList.remove('active');
    if (viewAb) viewAb.style.display = 'block';
    if (viewOrg) viewOrg.style.display = 'none';
    if (addBtn) addBtn.innerHTML = '<span>➕</span> Add New Antibiotic';
  } else {
    if (btnOrg) btnOrg.classList.add('active');
    if (btnAb) btnAb.classList.remove('active');
    if (viewAb) viewAb.style.display = 'none';
    if (viewOrg) viewOrg.style.display = 'block';
    if (addBtn) addBtn.innerHTML = '<span>➕</span> Add New Organism';
  }
}

function openAddCurrentModal() {
  if (currentDbSubtab === 'organisms') {
    openAddOrganismModal();
  } else {
    openAddAntibioticModal();
  }
}

/* ----------------------------------------------------
   ORGANISMS DATABASE MANAGER
---------------------------------------------------- */
function renderOrganismsTable(filterQuery = '') {
  const tbody = document.getElementById('db-org-table-body');
  if (!tbody) return;
  tbody.innerHTML = '';

  const query = filterQuery.toLowerCase().trim();
  const filtered = organismsDB.filter(org => {
    if (!query) return true;
    if (org.name.toLowerCase().includes(query)) return true;
    return (org.category || '').toLowerCase().includes(query);
  });

  filtered.forEach(org => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong style="font-style: italic; color: #1e3a8a;">${escapeHtml(org.name)}</strong></td>
      <td><span class="badge" style="background: #e0f2fe; color: #0369a1;">${escapeHtml(org.category || 'General')}</span></td>
      <td style="text-align: right;">
        <button type="button" class="btn-icon-only btn-edit" title="Edit">✏️</button>
        <button type="button" class="btn-icon-only btn-del" title="Delete">🗑️</button>
      </td>
    `;
    tr.querySelector('.btn-edit').addEventListener('click', () => openEditOrganismModal(org.id));
    tr.querySelector('.btn-del').addEventListener('click', () => deleteOrganism(org.id));
    tbody.appendChild(tr);
  });
}

function filterOrganismsTable(query) {
  renderOrganismsTable(query);
}

function openAddOrganismModal() {
  document.getElementById('organism-modal-title').textContent = 'Add New Organism';
  document.getElementById('modal-organism-id').value = '';
  document.getElementById('modal-organism-name').value = '';
  document.getElementById('modal-organism-category').value = '';
  document.getElementById('organism-modal').style.display = 'flex';
}

function openEditOrganismModal(id) {
  const org = organismsDB.find(x => x.id === id);
  if (!org) return;

  document.getElementById('organism-modal-title').textContent = 'Edit Organism';
  document.getElementById('modal-organism-id').value = org.id;
  document.getElementById('modal-organism-name').value = org.name;
  document.getElementById('modal-organism-category').value = org.category || '';
  document.getElementById('organism-modal').style.display = 'flex';
}

function closeOrganismModal() {
  document.getElementById('organism-modal').style.display = 'none';
}

async function handleSaveOrganism(e) {
  e.preventDefault();
  const id = document.getElementById('modal-organism-id').value;
  const name = document.getElementById('modal-organism-name').value.trim();
  const category = document.getElementById('modal-organism-category').value.trim();

  if (!name) return;

  if (id) {
    const org = organismsDB.find(x => x.id === id);
    if (org) {
      org.name = name;
      org.category = category;
    }
  } else {
    const newId = name.toLowerCase().replace(/[^a-z0-9]/g, '_');
    organismsDB.push({
      id: newId,
      name,
      category
    });
  }

  organismsDB.sort((a, b) => a.name.localeCompare(b.name));
  await saveOrganismsDatabase();
  closeOrganismModal();
  showToast('Organism saved to database!', 'success');
}

async function deleteOrganism(id) {
  const org = organismsDB.find(x => x.id === id);
  if (!org) return;
  if (confirm(`Are you sure you want to delete ${org.name}?`)) {
    organismsDB = organismsDB.filter(x => x.id !== id);
    await saveOrganismsDatabase();
    showToast(`${org.name} removed from database`, 'info');
  }
}

/* ----------------------------------------------------
   UI NAVIGATION & TOAST
---------------------------------------------------- */
function switchTab(tabId) {
  const tabs = document.querySelectorAll('.tab-btn');
  tabs.forEach(t => {
    const active = t.dataset.tab === tabId;
    t.classList.toggle('active', active);
    if (active) t.setAttribute('aria-current', 'step');
    else t.removeAttribute('aria-current');
  });

  const databaseBtn = document.getElementById('btn-database-toggle');
  if (databaseBtn) {
    const active = tabId === 'db-tab';
    databaseBtn.classList.toggle('active', active);
    if (active) databaseBtn.setAttribute('aria-current', 'page');
    else databaseBtn.removeAttribute('aria-current');
  }

  document.getElementById('report-tab-content').style.display = (tabId === 'report-tab') ? 'block' : 'none';
  document.getElementById('preview-tab-content').style.display = (tabId === 'preview-tab') ? 'block' : 'none';
  document.getElementById('db-tab-content').style.display = (tabId === 'db-tab') ? 'block' : 'none';

  if (tabId === 'preview-tab') {
    syncOfficialPaperPreview();
  }
}

function setupTabNavigation() {
  const tabs = document.querySelectorAll('.tab-btn');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      switchTab(tab.dataset.tab);
    });
  });

  const databaseBtn = document.getElementById('btn-database-toggle');
  if (databaseBtn) {
    databaseBtn.addEventListener('click', () => {
      switchTab('db-tab');
    });
  }
}

function setupActionButtons() {
  document.getElementById('btn-export-docx').addEventListener('click', handleExportDocx);
  
  document.getElementById('btn-print-report').addEventListener('click', () => {
    syncOfficialPaperPreview();
    window.print();
  });

  document.getElementById('btn-reset-form').addEventListener('click', () => {
    if (confirm('Clear current form?')) {
      // Patient inputs
      const pName = document.getElementById('input-patient-name');
      if (pName) pName.value = '';
      const dName = document.getElementById('input-doctor-name');
      if (dName) dName.value = '';
      const lCode = document.getElementById('input-lab-code');
      if (lCode) lCode.value = '';
      const pAge = document.getElementById('input-patient-age');
      if (pAge) pAge.value = '';
      initDateInputs();

      // Findings inputs
      document.getElementById('input-organism').value = '';
      const commentInput = document.getElementById('input-comment');
      if (commentInput) commentInput.value = '';
      initializeFormRows();
      showToast('Form cleared', 'info');
    }
  });

  window.addEventListener('beforeprint', syncOfficialPaperPreview);
}

function showToast(message, type = 'info') {
  const toast = document.getElementById('toast');
  const icon = document.getElementById('toast-icon');
  const msg = document.getElementById('toast-message');

  toast.className = `toast toast-${type} show`;
  icon.textContent = type === 'success' ? '✅' : type === 'error' ? '⚠️' : 'ℹ️';
  msg.textContent = message;

  setTimeout(() => {
    toast.classList.remove('show');
  }, 3500);
}

function highlightMatch(text, query) {
  if (!query) return escapeHtml(text);
  const idx = text.toLowerCase().indexOf(query);
  if (idx === -1) return escapeHtml(text);
  const before = text.substring(0, idx);
  const match = text.substring(idx, idx + query.length);
  const after = text.substring(idx + query.length);
  return `${escapeHtml(before)}<span class="item-highlight">${escapeHtml(match)}</span>${escapeHtml(after)}`;
}

function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/[&<>'"]/g, tag => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    "'": '&#39;',
    '"': '&quot;'
  }[tag] || tag));
}

function formatColumnHeader(text) {
  return escapeHtml(text).replace(/(\([^)]*\))/g, '<strong>$1</strong>');
}

// Strips characters that are illegal in filenames while keeping Arabic letters,
// which the previous ASCII-only filter turned into a row of underscores.
function sanitizeFileNamePart(text) {
  return (text || '')
    .replace(/[\\/:*?"<>|]+/g, ' ')
    .replace(/\s+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 60);
}

// Reports for the same patient are exported repeatedly, so the date and a short
// random suffix keep each download distinct instead of silently overwriting.
function buildExportFileName(prefix, label, extension, isoDate) {
  const date = /^\d{4}-\d{2}-\d{2}$/.test(isoDate || '')
    ? isoDate
    : new Date().toISOString().slice(0, 10);
  const suffix = String(Math.floor(Math.random() * 1000000)).padStart(6, '0');
  return [prefix, sanitizeFileNamePart(label), date, suffix].filter(Boolean).join('_') + extension;
}

// Isolates phone-number-like runs (digits/+/()/-) in <bdi dir="ltr"> so they don't
// get visually reordered inside an RTL paragraph (e.g. Arabic footer address).
function isolatePhoneNumbers(text) {
  return escapeHtml(text).replace(/[\d+()][\d+()\s-]*[\d)]/g, m => `<bdi dir="ltr">${m}</bdi>`);
}
