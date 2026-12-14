# -*- coding: utf-8 -*-
"""
Backend localization strings for English (en), Kannada (kn), and Hindi (hi).
"""

SUPPORTED_LANGUAGES = ("en", "kn", "hi")


def normalize_lang(lang):
    if not lang:
        return "en"
    code = str(lang).strip().lower()[:2]
    return code if code in SUPPORTED_LANGUAGES else "en"


ELIGIBILITY_DISCLAIMER = {
    "en": "These results are preliminary screening based on recorded scheme criteria. Final eligibility and approval are determined by the concerned government department.",
    "kn": "ಈ ಫಲಿತಾಂಶಗಳು ದಾಖಲಿಸಲಾದ ಯೋಜನೆಯ ಮಾನದಂಡಗಳ ಆಧಾರದ ಮೇಲೆ ಪ್ರಾಥಮಿಕ ಪರಿಶೀಲನೆಯಾಗಿದೆ. ಅಂತಿಮ ಅರ್ಹತೆ ಮತ್ತು ಅನುಮೋದನೆಯನ್ನು ಸಂಬಂಧಪಟ್ಟ ಸರ್ಕಾರಿ ಇಲಾಖೆಯು ನಿರ್ಧರಿಸುತ್ತದೆ.",
    "hi": "ये परिणाम दर्ज योजना मानदंडों के आधार पर प्रारंभिक जांच हैं। अंतिम पात्रता और स्वीकृति संबंधित सरकारी विभाग द्वारा निर्धारित की जाती है।",
}

RESULT_CATEGORIES = {
    "en": {
        "matches": "Matches Recorded Criteria",
        "needs_more_info": "Needs More Information",
        "does_not_match": "Does Not Match Recorded Criteria",
    },
    "kn": {
        "matches": "ದಾಖಲಾದ ಮಾನದಂಡಗಳಿಗೆ ಹೊಂದಿಕೆಯಾಗುತ್ತದೆ",
        "needs_more_info": "ಹೆಚ್ಚಿನ ಮಾಹಿತಿ ಅಗತ್ಯವಿದೆ",
        "does_not_match": "ದಾಖಲಾದ ಮಾನದಂಡಗಳಿಗೆ ಹೊಂದಿಕೆಯಾಗುವುದಿಲ್ಲ",
    },
    "hi": {
        "matches": "दर्ज मानदंडों से मेल खाता है",
        "needs_more_info": "अधिक जानकारी की आवश्यकता है",
        "does_not_match": "दर्ज मानदंडों से मेल नहीं खाता",
    },
}

REASON_TEMPLATES = {
    "en": {
        "matched": "All applicable recorded conditions are satisfied ({count} conditions matched).",
        "needs_info": "No disqualifying condition failed, but {missing_count} detail(s) are needed to complete screening.",
        "failed": "One or more recorded eligibility criteria or exclusions did not match ({failed_count} condition(s) unmet).",
        "excluded_prefix": "Excluded: ",
        "all_alt_failed": "None of the alternative eligibility criteria groups were satisfied.",
    },
    "kn": {
        "matched": "ಅನ್ವಯವಾಗುವ ಎಲ್ಲಾ ದಾಖಲಾದ ಮಾನದಂಡಗಳು ಪೂರ್ಣಗೊಂಡಿವೆ ({count} ಷರತ್ತುಗಳು ಹೊಂದಿಕೆಯಾಗಿವೆ).",
        "needs_info": "ಯಾವುದೇ ಅನರ್ಹತಾ ಷರತ್ತು ವಿಫಲವಾಗಿಲ್ಲ, ಆದರೆ ಪರಿಶೀಲನೆ ಪೂರ್ಣಗೊಳಿಸಲು {missing_count} ವಿವರ(ಗಳು) ಅಗತ್ಯವಿದೆ.",
        "failed": "ಒಂದು ಅಥವಾ ಹೆಚ್ಚಿನ ದಾಖಲಾದ ಅರ್ಹತಾ ಮಾನದಂಡಗಳು ಅಥವಾ ವಿನಾಯಿತಿಗಳು ಹೊಂದಿಕೆಯಾಗಲಿಲ್ಲ ({failed_count} ಷರತ್ತುಗಳು ಪೂರ್ಣಗೊಂಡಿಲ್ಲ).",
        "excluded_prefix": "ಹೊರತುಪಡಿಸಲಾಗಿದೆ: ",
        "all_alt_failed": "ಯಾವುದೇ ಪರ್ಯಾಯ ಅರ್ಹತಾ ಗುಂಪುಗಳು ಪೂರ್ಣಗೊಂಡಿಲ್ಲ.",
    },
    "hi": {
        "matched": "सभी लागू दर्ज शर्तें पूरी होती हैं ({count} मानदंड पूरे हुए)।",
        "needs_info": "कोई अयोग्यता शर्त विफल नहीं हुई, लेकिन जांच पूरी करने के लिए {missing_count} विवरण आवश्यक हैं।",
        "failed": "एक या अधिक दर्ज पात्रता मानदंड या अपवर्जन मेल नहीं खाते ({failed_count} शर्तें पूरी नहीं हुईं)।",
        "excluded_prefix": "अपवर्जित: ",
        "all_alt_failed": "कोई भी वैकल्पिक पात्रता समूह पूरा नहीं हुआ।",
    },
}

VALIDATION_MESSAGES = {
    "en": {
        "invalid_json": "Request body must be valid JSON.",
        "invalid_age": "Age must be a valid number between 0 and 120.",
        "invalid_income": "Annual family income must be a non-negative number.",
        "invalid_land": "Land area must be a non-negative number.",
        "scheme_not_found": "Requested government scheme was not found.",
        "db_error": "Unable to connect to the database. Please check MySQL configuration.",
        "contact_name_required": "Please enter your full name (at least 2 characters).",
        "contact_email_invalid": "Please enter a valid contact email or reference.",
        "contact_subject_required": "Please select or enter a subject.",
        "contact_message_required": "Please enter a message (at least 10 characters).",
        "contact_success": "Thank you! Your inquiry has been validated for demonstration. Remember: SchemeFinder is an informational portal and does not process official applications.",
    },
    "kn": {
        "invalid_json": "ವಿನಂತಿಯು ಮಾನ್ಯವಾದ JSON ಆಗಿರಬೇಕು.",
        "invalid_age": "ವಯಸ್ಸು 0 ಮತ್ತು 120 ರ ನಡುವಿನ ಮಾನ್ಯ ಸಂಖ್ಯೆಯಾಗಿರಬೇಕು.",
        "invalid_income": "ವಾರ್ಷಿಕ ಕುಟುಂಬ ಆದಾಯವು ಋಣಾತ್ಮಕವಲ್ಲದ ಸಂಖ್ಯೆಯಾಗಿರಬೇಕು.",
        "invalid_land": "ಭೂಮಿಯ ವಿಸ್ತೀರ್ಣವು ಋಣಾತ್ಮಕವಲ್ಲದ ಸಂಖ್ಯೆಯಾಗಿರಬೇಕು.",
        "scheme_not_found": "ಕೋರಿದ ಸರ್ಕಾರಿ ಯೋಜನೆ ಕಂಡುಬಂದಿಲ್ಲ.",
        "db_error": "ಡೇಟಾಬೇಸ್‌ಗೆ ಸಂಪರ್ಕಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು MySQL ಸೆಟ್ಟಿಂಗ್ ಪರಿಶೀಲಿಸಿ.",
        "contact_name_required": "ದಯವಿಟ್ಟು ನಿಮ್ಮ ಪೂರ್ಣ ಹೆಸರನ್ನು ನಮೂದಿಸಿ (ಕನಿಷ್ಠ 2 ಅಕ್ಷರಗಳು).",
        "contact_email_invalid": "ದಯವಿಟ್ಟು ಮಾನ್ಯ ಇಮೇಲ್ ಅಥವಾ ಸಂಪರ್ಕ ವಿವರ ನಮೂದಿಸಿ.",
        "contact_subject_required": "ದಯವಿಟ್ಟು ವಿಷಯವನ್ನು ನಮೂದಿಸಿ.",
        "contact_message_required": "ದಯವಿಟ್ಟು ಕನಿಷ್ಠ 10 ಅಕ್ಷರಗಳ ಸಂದೇಶವನ್ನು ನಮೂದಿಸಿ.",
        "contact_success": "ಧನ್ಯವಾದಗಳು! ನಿಮ್ಮ ವಿಚಾರಣೆಯನ್ನು ಪ್ರದರ್ಶನಕ್ಕಾಗಿ ಪರಿಶೀಲಿಸಲಾಗಿದೆ. ಗಮನಿಸಿ: SchemeFinder ಮಾಹಿತಿ ಪೋರ್ಟಲ್ ಆಗಿದ್ದು ಅಧಿಕೃತ ಅರ್ಜಿಗಳನ್ನು ಸ್ವೀಕರಿಸುವುದಿಲ್ಲ.",
    },
    "hi": {
        "invalid_json": "अनुरोध बॉडी मान्य JSON होनी चाहिए।",
        "invalid_age": "आयु 0 से 120 के बीच एक मान्य संख्या होनी चाहिए।",
        "invalid_income": "वार्षिक पारिवारिक आय शून्य या धनात्मक संख्या होनी चाहिए।",
        "invalid_land": "भूमि का क्षेत्रफल शून्य या धनात्मक संख्या होना चाहिए।",
        "scheme_not_found": "अनुरोधित सरकारी योजना नहीं मिली।",
        "db_error": "डेटाबेस से कनेक्ट करने में असमर्थ। कृपया MySQL कॉन्फ़िगरेशन जांचें।",
        "contact_name_required": "कृपया अपना पूरा नाम दर्ज करें (कम से कम 2 अक्षर)।",
        "contact_email_invalid": "कृपया मान्य ईमेल या संपर्क विवरण दर्ज करें।",
        "contact_subject_required": "कृपया विषय चुनें या दर्ज करें।",
        "contact_message_required": "कृपया कम से कम 10 अक्षरों का संदेश दर्ज करें।",
        "contact_success": "धन्यवाद! आपकी पूछताछ की जांच हो गई है। ध्यान दें: SchemeFinder एक सूचनात्मक पोर्टल है और आधिकारिक आवेदन स्वीकार नहीं करता है।",
    },
}


def get_backend_i18n(lang):
    code = normalize_lang(lang)
    return {
        "language": code,
        "disclaimer": ELIGIBILITY_DISCLAIMER[code],
        "result_categories": RESULT_CATEGORIES[code],
        "validation": VALIDATION_MESSAGES[code],
    }
