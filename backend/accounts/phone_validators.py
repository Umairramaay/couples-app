"""
Phone number format validation for international phone numbers.
Validates format only, not actual number verification.
"""
import re


# Phone number format patterns by country code
# Based on E.164 and common international formats
PHONE_FORMATS = {
    "+1": {  # USA, Canada
        "countries": ["USA", "Canada"],
        "length": 10,
        "pattern": r"^\d{10}$",
        "example": "2025551234",
        "description": "10 digits (e.g., 2025551234)"
    },
    "+44": {  # UK
        "countries": ["United Kingdom"],
        "length": (10, 11),
        "pattern": r"^\d{10,11}$",
        "example": "2071838750",
        "description": "10-11 digits (e.g., 2071838750)"
    },
    "+91": {  # India
        "countries": ["India"],
        "length": 10,
        "pattern": r"^\d{10}$",
        "example": "9876543210",
        "description": "10 digits (e.g., 9876543210)"
    },
    "+34": {  # Spain
        "countries": ["Spain"],
        "length": 9,
        "pattern": r"^\d{9}$",
        "example": "912345678",
        "description": "9 digits (e.g., 912345678)"
    },
    "+33": {  # France
        "countries": ["France"],
        "length": 9,
        "pattern": r"^\d{9}$",
        "example": "123456789",
        "description": "9 digits (e.g., 123456789)"
    },
    "+49": {  # Germany
        "countries": ["Germany"],
        "length": (9, 11),
        "pattern": r"^\d{9,11}$",
        "example": "30123456789",
        "description": "9-11 digits (e.g., 30123456789)"
    },
    "+39": {  # Italy
        "countries": ["Italy"],
        "length": 10,
        "pattern": r"^\d{10}$",
        "example": "3012345678",
        "description": "10 digits (e.g., 3012345678)"
    },
    "+61": {  # Australia
        "countries": ["Australia"],
        "length": 9,
        "pattern": r"^\d{9}$",
        "example": "212345678",
        "description": "9 digits (e.g., 212345678)"
    },
    "+81": {  # Japan
        "countries": ["Japan"],
        "length": (9, 10),
        "pattern": r"^\d{9,10}$",
        "example": "9012345678",
        "description": "9-10 digits (e.g., 9012345678)"
    },
    "+86": {  # China
        "countries": ["China"],
        "length": 10,
        "pattern": r"^\d{10}$",
        "example": "1012345678",
        "description": "10 digits (e.g., 1012345678)"
    },
    "+55": {  # Brazil
        "countries": ["Brazil"],
        "length": (10, 11),
        "pattern": r"^\d{10,11}$",
        "example": "11987654321",
        "description": "10-11 digits (e.g., 11987654321)"
    },
    "+27": {  # South Africa
        "countries": ["South Africa"],
        "length": 9,
        "pattern": r"^\d{9}$",
        "example": "101234567",
        "description": "9 digits (e.g., 101234567)"
    },
    "+31": {  # Netherlands
        "countries": ["Netherlands"],
        "length": 9,
        "pattern": r"^\d{9}$",
        "example": "612345678",
        "description": "9 digits (e.g., 612345678)"
    },
    "+32": {  # Belgium
        "countries": ["Belgium"],
        "length": 9,
        "pattern": r"^\d{9}$",
        "example": "412345678",
        "description": "9 digits (e.g., 412345678)"
    },
    "+43": {  # Austria
        "countries": ["Austria"],
        "length": (9, 10),
        "pattern": r"^\d{9,10}$",
        "example": "6641234567",
        "description": "9-10 digits (e.g., 6641234567)"
    },
    "+41": {  # Switzerland
        "countries": ["Switzerland"],
        "length": 9,
        "pattern": r"^\d{9}$",
        "example": "761234567",
        "description": "9 digits (e.g., 761234567)"
    },
    "+46": {  # Sweden
        "countries": ["Sweden"],
        "length": 9,
        "pattern": r"^\d{9}$",
        "example": "701234567",
        "description": "9 digits (e.g., 701234567)"
    },
    "+47": {  # Norway
        "countries": ["Norway"],
        "length": 8,
        "pattern": r"^\d{8}$",
        "example": "91234567",
        "description": "8 digits (e.g., 91234567)"
    },
    "+45": {  # Denmark
        "countries": ["Denmark"],
        "length": 8,
        "pattern": r"^\d{8}$",
        "example": "40123456",
        "description": "8 digits (e.g., 40123456)"
    },
    "+358": {  # Finland
        "countries": ["Finland"],
        "length": 9,
        "pattern": r"^\d{9}$",
        "example": "412345678",
        "description": "9 digits (e.g., 412345678)"
    },
    "+48": {  # Poland
        "countries": ["Poland"],
        "length": 9,
        "pattern": r"^\d{9}$",
        "example": "512345678",
        "description": "9 digits (e.g., 512345678)"
    },
    "+420": {  # Czech Republic
        "countries": ["Czech Republic"],
        "length": 9,
        "pattern": r"^\d{9}$",
        "example": "601123456",
        "description": "9 digits (e.g., 601123456)"
    },
    "+421": {  # Slovakia
        "countries": ["Slovakia"],
        "length": 9,
        "pattern": r"^\d{9}$",
        "example": "901123456",
        "description": "9 digits (e.g., 901123456)"
    },
    "+36": {  # Hungary
        "countries": ["Hungary"],
        "length": 9,
        "pattern": r"^\d{9}$",
        "example": "201234567",
        "description": "9 digits (e.g., 201234567)"
    },
    "+40": {  # Romania
        "countries": ["Romania"],
        "length": 9,
        "pattern": r"^\d{9}$",
        "example": "712345678",
        "description": "9 digits (e.g., 712345678)"
    },
    "+359": {  # Bulgaria
        "countries": ["Bulgaria"],
        "length": 9,
        "pattern": r"^\d{9}$",
        "example": "881234567",
        "description": "9 digits (e.g., 881234567)"
    },
    "+30": {  # Greece
        "countries": ["Greece"],
        "length": 10,
        "pattern": r"^\d{10}$",
        "example": "6912345678",
        "description": "10 digits (e.g., 6912345678)"
    },
    "+351": {  # Portugal
        "countries": ["Portugal"],
        "length": 9,
        "pattern": r"^\d{9}$",
        "example": "912345678",
        "description": "9 digits (e.g., 912345678)"
    },
    "+1": {  # Mexico (shares +1 but different format)
        "countries": ["Mexico"],
        "length": 10,
        "pattern": r"^\d{10}$",
        "example": "5512345678",
        "description": "10 digits (e.g., 5512345678)"
    },
    "+52": {  # Mexico (alternative)
        "countries": ["Mexico"],
        "length": 10,
        "pattern": r"^\d{10}$",
        "example": "5512345678",
        "description": "10 digits (e.g., 5512345678)"
    },
    "+54": {  # Argentina
        "countries": ["Argentina"],
        "length": 10,
        "pattern": r"^\d{10}$",
        "example": "1112345678",
        "description": "10 digits (e.g., 1112345678)"
    },
    "+56": {  # Chile
        "countries": ["Chile"],
        "length": 9,
        "pattern": r"^\d{9}$",
        "example": "912345678",
        "description": "9 digits (e.g., 912345678)"
    },
    "+57": {  # Colombia
        "countries": ["Colombia"],
        "length": 10,
        "pattern": r"^\d{10}$",
        "example": "3101234567",
        "description": "10 digits (e.g., 3101234567)"
    },
    "+58": {  # Venezuela
        "countries": ["Venezuela"],
        "length": 10,
        "pattern": r"^\d{10}$",
        "example": "4121234567",
        "description": "10 digits (e.g., 4121234567)"
    },
    "+51": {  # Peru
        "countries": ["Peru"],
        "length": 9,
        "pattern": r"^\d{9}$",
        "example": "912345678",
        "description": "9 digits (e.g., 912345678)"
    },
    "+66": {  # Thailand
        "countries": ["Thailand"],
        "length": 9,
        "pattern": r"^\d{9}$",
        "example": "812345678",
        "description": "9 digits (e.g., 812345678)"
    },
    "+60": {  # Malaysia
        "countries": ["Malaysia"],
        "length": (9, 10),
        "pattern": r"^\d{9,10}$",
        "example": "123456789",
        "description": "9-10 digits (e.g., 123456789)"
    },
    "+65": {  # Singapore
        "countries": ["Singapore"],
        "length": 8,
        "pattern": r"^\d{8}$",
        "example": "81234567",
        "description": "8 digits (e.g., 81234567)"
    },
    "+63": {  # Philippines
        "countries": ["Philippines"],
        "length": 10,
        "pattern": r"^\d{10}$",
        "example": "9101234567",
        "description": "10 digits (e.g., 9101234567)"
    },
    "+62": {  # Indonesia
        "countries": ["Indonesia"],
        "length": (9, 12),
        "pattern": r"^\d{9,12}$",
        "example": "812345678",
        "description": "9-12 digits (e.g., 812345678)"
    },
    "+64": {  # New Zealand
        "countries": ["New Zealand"],
        "length": 9,
        "pattern": r"^\d{9}$",
        "example": "212345678",
        "description": "9 digits (e.g., 212345678)"
    },
    "+82": {  # South Korea
        "countries": ["South Korea"],
        "length": 10,
        "pattern": r"^\d{10}$",
        "example": "1012345678",
        "description": "10 digits (e.g., 1012345678)"
    },
    "+84": {  # Vietnam
        "countries": ["Vietnam"],
        "length": 9,
        "pattern": r"^\d{9}$",
        "example": "912345678",
        "description": "9 digits (e.g., 912345678)"
    },
    "+852": {  # Hong Kong
        "countries": ["Hong Kong"],
        "length": 8,
        "pattern": r"^\d{8}$",
        "example": "91234567",
        "description": "8 digits (e.g., 91234567)"
    },
    "+886": {  # Taiwan
        "countries": ["Taiwan"],
        "length": 9,
        "pattern": r"^\d{9}$",
        "example": "912345678",
        "description": "9 digits (e.g., 912345678)"
    },
    "+90": {  # Turkey
        "countries": ["Turkey"],
        "length": 10,
        "pattern": r"^\d{10}$",
        "example": "5312345678",
        "description": "10 digits (e.g., 5312345678)"
    },
    "+972": {  # Israel
        "countries": ["Israel"],
        "length": 9,
        "pattern": r"^\d{9}$",
        "example": "501234567",
        "description": "9 digits (e.g., 501234567)"
    },
    "+966": {  # Saudi Arabia
        "countries": ["Saudi Arabia"],
        "length": 9,
        "pattern": r"^\d{9}$",
        "example": "501234567",
        "description": "9 digits (e.g., 501234567)"
    },
    "+971": {  # UAE
        "countries": ["United Arab Emirates"],
        "length": 9,
        "pattern": r"^\d{9}$",
        "example": "501234567",
        "description": "9 digits (e.g., 501234567)"
    },
    "+974": {  # Qatar
        "countries": ["Qatar"],
        "length": 8,
        "pattern": r"^\d{8}$",
        "example": "33123456",
        "description": "8 digits (e.g., 33123456)"
    },
    "+976": {  # Mongolia
        "countries": ["Mongolia"],
        "length": 8,
        "pattern": r"^\d{8}$",
        "example": "88123456",
        "description": "8 digits (e.g., 88123456)"
    },
    "+880": {  # Bangladesh
        "countries": ["Bangladesh"],
        "length": 10,
        "pattern": r"^\d{10}$",
        "example": "1912345678",
        "description": "10 digits (e.g., 1912345678)"
    },
    "+92": {  # Pakistan
        "countries": ["Pakistan"],
        "length": 10,
        "pattern": r"^\d{10}$",
        "example": "3001234567",
        "description": "10 digits (e.g., 3001234567)"
    },
    "+98": {  # Iran
        "countries": ["Iran"],
        "length": 10,
        "pattern": r"^\d{10}$",
        "example": "9121234567",
        "description": "10 digits (e.g., 9121234567)"
    },
    "+971": {  # Egypt (shares with UAE code context, but Egypt is +20)
        "countries": ["Egypt"],
        "length": 10,
        "pattern": r"^\d{10}$",
        "example": "1001234567",
        "description": "10 digits (e.g., 1001234567)"
    },
    "+20": {  # Egypt (actual code)
        "countries": ["Egypt"],
        "length": 10,
        "pattern": r"^\d{10}$",
        "example": "1001234567",
        "description": "10 digits (e.g., 1001234567)"
    },
    "+234": {  # Nigeria
        "countries": ["Nigeria"],
        "length": 10,
        "pattern": r"^\d{10}$",
        "example": "8012345678",
        "description": "10 digits (e.g., 8012345678)"
    },
    "+254": {  # Kenya
        "countries": ["Kenya"],
        "length": 9,
        "pattern": r"^\d{9}$",
        "example": "712345678",
        "description": "9 digits (e.g., 712345678)"
    },
    "+256": {  # Uganda
        "countries": ["Uganda"],
        "length": 9,
        "pattern": r"^\d{9}$",
        "example": "702345678",
        "description": "9 digits (e.g., 702345678)"
    },
    "+212": {  # Morocco
        "countries": ["Morocco"],
        "length": 9,
        "pattern": r"^\d{9}$",
        "example": "612345678",
        "description": "9 digits (e.g., 612345678)"
    },
    "+213": {  # Algeria
        "countries": ["Algeria"],
        "length": 9,
        "pattern": r"^\d{9}$",
        "example": "561234567",
        "description": "9 digits (e.g., 561234567)"
    },
    "+216": {  # Tunisia
        "countries": ["Tunisia"],
        "length": 8,
        "pattern": r"^\d{8}$",
        "example": "91234567",
        "description": "8 digits (e.g., 91234567)"
    },
}


def get_valid_country_codes():
    """Returns list of all valid country codes."""
    return list(PHONE_FORMATS.keys())


def validate_phone_format(country_code, phone_number):
    """
    Validate phone number format for a given country code.
    
    Args:
        country_code: International country code (e.g., "+1", "+44")
        phone_number: Phone number without country code (digits only)
    
    Returns:
        dict: {"valid": bool, "error": str or None}
    
    Raises:
        ValueError: If country code is not supported
    """
    # Remove any spaces or formatting from phone number
    phone_number = phone_number.strip()
    
    # Validate country code exists
    if country_code not in PHONE_FORMATS:
        valid_codes = ", ".join(get_valid_country_codes())
        raise ValueError(
            f"Country code '{country_code}' is not supported. "
            f"Valid codes: {valid_codes}"
        )
    
    format_info = PHONE_FORMATS[country_code]
    pattern = format_info["pattern"]
    
    # Check if phone number matches pattern
    if not re.match(pattern, phone_number):
        description = format_info["description"]
        example = format_info["example"]
        return {
            "valid": False,
            "error": f"Invalid phone format for {country_code}. "
                    f"Expected: {description} (e.g., {example})"
        }
    
    return {"valid": True, "error": None}


def get_phone_format_info(country_code):
    """Get format information for a country code."""
    if country_code not in PHONE_FORMATS:
        return None
    return PHONE_FORMATS[country_code]
