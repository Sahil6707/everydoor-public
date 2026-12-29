const names=['Mobile phone','Reliable internet','Printer','Transport','English support','Computer','Matching details','Android phone','OTR already issued','NSP reference number','Digital copy accepted','Postal delivery','Acknowledgement slip','Payment method','Student record','Office availability','Issue window open','Signed declaration','Allocation and stock confirmed','Time (min)','Budget (₹)','Distance (km)']
const hindi=['मोबाइल','स्थिर इंटरनेट','प्रिंटर','यातायात','अंग्रेज़ी सहायता','कंप्यूटर','सही विवरण','एंड्रॉयड फ़ोन','ओटीआर मिल चुका है','संदर्भ संख्या','डिजिटल प्रति मान्य है','डाक सेवा','पावती','भुगतान का साधन','छात्र रिकॉर्ड','कार्यालय जाने का समय','वितरण का समय खुला है','हस्ताक्षरित घोषणा','आवंटन और उपलब्धता की पुष्टि','समय (मिनट)','बजट (₹)','दूरी (किमी)']
const titles=['कॉलेज पुस्तक अनुदान','एनएसपी ओटीआर ढूँढें या पूरा करें','सीबीएसई प्रमाणपत्र की दूसरी प्रति','जेएनजीईसी पुस्तक बैंक से किताबें लेना']
const sources=[
 ['EveryDoor','','Fictional campus policy. A printed form and an office visit are required. Digital copies and online submission are proposals.','काल्पनिक कॉलेज योजना। प्रिंट और कार्यालय में जमा करना ज़रूरी है। डिजिटल प्रति और ऑनलाइन आवेदन केवल प्रस्ताव हैं।'],
 ['Ministry of Education, 2024','https://www.education.gov.in/sites/upload_files/mhrd/files/PIB2030218.pdf','Historical NMMSS instructions for students issued an OTR or reference number after 2023–24 verification. Use Aadhaar Face RD and NSP OTR for the reference route. New registrations are outside this example.','2023–24 के सत्यापन के बाद ओटीआर या संदर्भ संख्या पाने वालों की पुरानी प्रक्रिया। संदर्भ संख्या के लिए Aadhaar Face RD और NSP OTR का उपयोग करें। नया पंजीकरण शामिल नहीं है।'],
 ['CBSE, 2021','https://www.cbse.gov.in/cbsenew/documents/20210628_Circular%20Procedure%20of%20Applying%20for%20Duplicate%20Certificates%20Online%20English.pdf','Class X or XII. The circular describes digital copies from 2004 via DigiLocker. For paper, apply online and choose Speed Post or collect with the acknowledgement slip. Check current fees. Base fees are excluded.','कक्षा 10 या 12। 2004 से डिजिटल प्रतियाँ डिजिलॉकर पर हैं। मुद्रित प्रति के लिए स्पीड पोस्ट या पावती लेकर कार्यालय जाएँ। मूल शुल्क शामिल नहीं है।'],
 ['JNGEC library guidelines','https://www.jngec.ac.in/downloads/Book%20Bank%20Guidelines%20JNGEC%20Sundernagar.pdf','First-year B.Tech book bank at JNGEC Sundernagar. Practise borrowing after the library confirms priority and allocation. Availability is never guaranteed. Check this semester’s dates, fines and return rules.','जेएनजीईसी सुंदरनगर के प्रथम वर्ष बीटेक विद्यार्थियों के लिए। पुस्तकालय से प्राथमिकता और आवंटन की पुष्टि कर लें। उपलब्धता की गारंटी नहीं है। तारीख, जुर्माना और वापसी के नियम जाँचें।']]
const helpNotes=[
 ['Try the four student stories in Lab. The grant and its rules are fictional.','लैब में चार विद्यार्थियों की कहानियाँ देखें। यह अनुदान और इसके नियम काल्पनिक हैं।'],
 ['An OTR is a one-time registration number. This 2024 example covers returning NMMSS students. If you have neither number, ask your institute about the current registration route. An OTR alone does not submit a scholarship application.','ओटीआर एक बार का पंजीकरण नंबर है। यह 2024 का उदाहरण पहले से पंजीकृत एनएमएमएसएस छात्रों के लिए है। दोनों नंबर नहीं हैं तो संस्थान से नया तरीका पूछें। केवल ओटीआर से छात्रवृत्ति आवेदन जमा नहीं होता।'],
 ['Ask the recipient if a digital document will work. Confirm your exam year is available. For paper, check the current fee and delivery choices before paying. Keep the acknowledgement.','पहले पूछें कि डिजिटल प्रति मान्य है या नहीं। अपने परीक्षा वर्ष की उपलब्धता जाँचें। कागज़ी प्रति के लिए शुल्क और भेजने के विकल्प की पुष्टि करें। पावती रखें।'],
 ['The guidelines give certain groups priority and describe allocation of remaining books. Ask the library which rule applies. Plan both the pickup and the return trip. Late or damaged books can cost extra.','कुछ समूहों को प्राथमिकता दी जाती है। बची किताबों के नियम पुस्तकालय से पूछें। लेने और लौटाने, दोनों यात्राओं की योजना बनाएँ। देरी या नुकसान पर खर्च हो सकता है।']
]
const hints={
 form:['Check you can open the sample form on a phone or computer.','देखें कि फोन या कंप्यूटर पर फॉर्म खुल सकता है।'],
 check:['Compare spelling with the student record. Ask the college about discrepancies.','छात्र रिकॉर्ड में नाम की वर्तनी मिलाएँ। गलती हो तो कॉलेज से पूछें।'],
 print:['Find a printer before the office trip. Ask if staff can help with printing.','जाने से पहले प्रिंटर की व्यवस्था करें। कर्मचारी से मदद के लिए पूछें।'],
 desk:['Confirm the office hours and the round trip.','कार्यालय का समय और आने-जाने की व्यवस्था जाँचें।'],
 finish:['Keep the acknowledgement until the request is resolved.','काम पूरा होने तक पावती रखें।'],
 status:['Look for an OTR or reference number in prior messages. Do not enter it here.','पुराने संदेशों में ओटीआर या संदर्भ संख्या देखें। यहाँ दर्ज न करें।'],
 existing:['Use the official recovery option if the message is missing.','संदेश न मिले तो आधिकारिक पोर्टल से नंबर वापस पाएँ।'],
 apps:['Check the official publisher and whether your device supports both apps.','दोनों ऐप का आधिकारिक प्रकाशक और फोन की अनुकूलता जाँचें।'],
 verify:['Use only the official app. Ask your institute for help if verification fails.','केवल आधिकारिक ऐप इस्तेमाल करें। जाँच विफल होने पर संस्थान से पूछें।'],
 portal:['Confirm the current scholarship deadline and complete the separate application.','वर्तमान अंतिम तिथि जाँचें और छात्रवृत्ति का अलग आवेदन भरें।'],
 choose:['Check whether the recipient requires paper before ordering a copy.','प्रति मँगाने से पहले पूछें कि कागज़ी दस्तावेज़ अनिवार्य है या नहीं।'],
 locker:['Check the issued document and the exam year.','जारी दस्तावेज़ और परीक्षा वर्ष मिलाएँ।'],
 request:['Use the current board portal to check fees and instructions.','शुल्क और निर्देश बोर्ड के वर्तमान पोर्टल पर देखें।'],
 mail:['Check delivery charges and the address directly on the official site.','डिलीवरी शुल्क और पता आधिकारिक साइट पर जाँचें।'],
 collect:['Check which office holds your document and what to bring.','पता करें कि दस्तावेज़ किस कार्यालय में है और क्या लाना है।'],
 save:['Keep tracking details private.','ट्रैकिंग जानकारी निजी रखें।'],
 term:['Ask the librarian about current priority rules and issue dates.','प्राथमिकता और वितरण की तारीख पुस्तकालय से पूछें।'],
 list:['Check the titles and authors on your course reading list.','पाठ्यक्रम की सूची में नाम और लेखक जाँचें।'],
 sign:['Read the loss, damage and late return terms first.','पहले गुम होने, नुकसान और देरी की शर्तें पढ़ें।'],
 issue:['Ask what is in stock and inspect the condition at pickup.','उपलब्धता पूछें और लेते समय किताब की हालत देखें।'],
 return:['Confirm the exact due date and keep proof of return.','अंतिम तिथि की पुष्टि करें और वापसी का प्रमाण रखें।']
}
