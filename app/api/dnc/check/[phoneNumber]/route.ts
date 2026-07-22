import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

// Supported US area codes for DNC verification
const SUPPORTED_AREA_CODES = new Set([
  // Continental US area codes
  '201', '202', '203', '205', '206', '207', '208', '209', '210', '212', '213', '214', '215', '216', '217', '218', '219',
  '220', '223', '224', '225', '227', '228', '229', '231', '234', '239', '240', '242', '246', '248', '251', '252', '253', '254',
  '256', '259', '260', '262', '264', '267', '269', '270', '272', '274', '276', '278', '279', '281', '283', '284', '289', '301', '302',
  '303', '304', '305', '307', '308', '309', '310', '312', '313', '314', '315', '316', '317', '318', '319', '320', '321', '323', '325',
  '327', '330', '331', '332', '334', '336', '337', '339', '340', '341', '345', '346', '347', '351', '352', '354', '360', '361', '364',
  '369', '380', '384', '385', '386', '401', '402', '404', '405', '406', '407', '408', '409', '410', '412', '413', '414', '415', '417',
  '419', '423', '424', '425', '430', '432', '434', '435', '438', '440', '441', '442', '443', '445', '447', '448', '451', '456', '458',
  '459', '463', '464', '469', '470', '470', '472', '474', '475', '478', '479', '480', '484', '499', '501', '502', '503', '504', '505',
  '506', '507', '508', '509', '510', '512', '513', '514', '515', '516', '517', '518', '520', '521', '522', '523', '524', '525', '526',
  '527', '528', '529', '530', '531', '533', '534', '535', '536', '537', '538', '539', '540', '541', '543', '544', '545', '546', '547',
  '548', '549', '551', '557', '558', '559', '560', '561', '562', '563', '564', '565', '566', '567', '568', '569', '570', '571', '572',
  '573', '574', '575', '576', '577', '578', '579', '580', '581', '582', '585', '586', '587', '588', '589', '590', '591', '592', '593',
  '594', '595', '596', '597', '598', '599', '600', '601', '602', '603', '605', '606', '607', '608', '609', '610', '612', '613', '614',
  '615', '616', '617', '618', '619', '620', '623', '626', '627', '628', '629', '630', '631', '636', '639', '640', '641', '646', '647',
  '648', '649', '650', '651', '656', '657', '658', '659', '660', '661', '662', '664', '667', '668', '669', '670', '671', '672', '673',
  '674', '675', '676', '677', '678', '679', '680', '681', '682', '684', '685', '686', '687', '688', '689', '690', '691', '692', '693',
  '694', '695', '696', '697', '698', '699', '700', '701', '702', '703', '704', '705', '706', '707', '708', '709', '710', '712', '713',
  '714', '715', '716', '717', '718', '719', '720', '724', '725', '726', '727', '728', '730', '731', '732', '734', '735', '736', '737',
  '738', '739', '740', '741', '742', '743', '744', '745', '746', '747', '749', '751', '752', '754', '757', '758', '760', '761', '762',
  '763', '764', '765', '766', '769', '770', '771', '772', '773', '774', '775', '779', '780', '781', '782', '784', '785', '786', '787',
  '793', '794', '795', '797', '798', '799', '800', '801', '802', '803', '804', '805', '806', '807', '808', '809', '810', '812', '813',
  '814', '815', '816', '817', '818', '819', '820', '821', '822', '823', '824', '825', '826', '827', '828', '829', '830', '831', '832',
  '833', '834', '835', '836', '837', '838', '839', '840', '841', '842', '843', '844', '845', '846', '847', '848', '849', '850', '851',
  '852', '854', '855', '856', '857', '858', '859', '860', '861', '862', '863', '864', '865', '866', '867', '868', '869', '870', '871',
  '872', '873', '874', '875', '876', '877', '878', '879', '880', '881', '882', '884', '885', '886', '887', '888', '889', '890', '891',
  '892', '893', '894', '895', '896', '897', '898', '899', '900', '901', '902', '903', '904', '905', '906', '907', '908', '909', '910',
  '912', '913', '914', '915', '916', '917', '918', '919', '920', '921', '922', '923', '924', '925', '926', '927', '928', '929', '930',
  '931', '932', '933', '934', '935', '936', '937', '938', '939', '940', '941', '942', '943', '944', '945', '946', '947', '948', '949',
  '947', '948', '949', '950', '951', '952', '954', '955', '956', '957', '958', '959', '960', '961', '962', '963', '964', '965',
  '966', '967', '968', '969', '970', '971', '972', '973', '974', '975', '976', '977', '978', '979', '980', '981', '982', '983', '984',
  '985', '986', '987', '988', '989', '990', '991', '992', '993', '994', '995', '996', '997', '998', '999'
]);

// Mock DNC entries database - replace with actual database in production
const DNC_ENTRIES: Record<string, any[]> = {
  tenant_default: [],
  tenant_1: [],
  tenant_2: [],
};

function isAreaCodeSupported(phoneNumber: string): boolean {
  // Remove all non-digit characters
  const digits = phoneNumber.replace(/\D/g, '');
  
  // For US numbers, check the area code (first 3 digits for 10-digit numbers, or digits 2-4 for 11-digit with country code)
  let areaCode: string;
  
  if (digits.length === 10) {
    areaCode = digits.substring(0, 3);
  } else if (digits.length === 11 && digits.startsWith('1')) {
    areaCode = digits.substring(1, 4);
  } else {
    // For international numbers or other formats, consider unsupported
    return false;
  }
  
  return SUPPORTED_AREA_CODES.has(areaCode);
}

export async function GET(
  request: NextRequest,
  { params }: { params: { phoneNumber: string } }
) {
  try {
    const cookieStore = cookies();
    const tenantId = cookieStore.get("tenant_id")?.value;
    const phoneNumber = params.phoneNumber;

    if (!phoneNumber) {
      return NextResponse.json(
        { error: "Phone number is required" },
        { status: 400 }
      );
    }

    // Normalize phone number (remove non-digits)
    const normalizedPhone = phoneNumber.replace(/\D/g, "");

    if (normalizedPhone.length !== 10 && normalizedPhone.length !== 11) {
      return NextResponse.json(
        { error: "Invalid phone number format" },
        { status: 400 }
      );
    }

    // Check if area code is supported
    const areaCodeSupported = isAreaCodeSupported(phoneNumber);
    
    // Check internal DNC for this tenant
    let internalDncEntry = null;
    let isInInternalDnc = false;
    
    if (tenantId) {
      const entries = DNC_ENTRIES[tenantId] || [];
      internalDncEntry = entries.find(entry => 
        entry.phone_number.replace(/\D/g, '') === normalizedPhone
      );
      isInInternalDnc = !!internalDncEntry;
    }

    // Mock National DNC check - in production, call actual National DNC API
    let nationalDncInfo = null;
    let isInNationalDnc = false;
    
    // Only check National DNC for supported area codes
    if (areaCodeSupported) {
      // Mock: 30% chance of being in National DNC for supported area codes
      const mockInNationalDnc = Math.random() > 0.7;
      if (mockInNationalDnc) {
        isInNationalDnc = true;
        nationalDncInfo = {
          phoneNumber: normalizedPhone,
          isInNationalDnc: true,
          verifiedAt: new Date().toISOString(),
          collectionUsed: "National DNC Registry",
          listingDate: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString()
        };
      }
    }

    const result = {
      isInAnyDnc: isInInternalDnc || isInNationalDnc,
      isInInternalDnc,
      isInNationalDnc,
      internalDncEntry,
      nationalDncInfo,
      areaCodeSupported,
      checkedAt: new Date().toISOString()
    };

    return NextResponse.json(result);
  } catch (error) {
    console.error("DNC check error:", error);
    return NextResponse.json(
      { error: "Failed to check phone number" },
      { status: 500 }
    );
  }
}
