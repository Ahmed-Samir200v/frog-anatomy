// Original scripts for the 11 guided steps, keyed to the specimen part.
const GUIDE_NARRATION = {
  Skin_: {
    ar: 'اِبْدَأْ بِفَحْصِ سَطْحِ الضِّفْدَعِ. يُغَطِّي الجِلْدُ الجِسْمَ كُلَّهُ، وَتُحافِظُ الغُدَدُ المُخاطِيَّةُ عَلى رُطوبَتِهِ. يَحْمي الجِلْدُ ما تَحْتَهُ، وَيُساهِمُ في تَبادُلِ الغازاتِ.',
    en: 'Start with the outside of the frog. The skin covers the body, and mucus glands help keep it moist. As well as protecting the tissues underneath, the moist skin helps the frog exchange gases.'
  },
  Rectus_abdominus: {
    ar: 'بَعْدَ رَفْعِ الجِلْدِ، اُنْظُرْ إِلى العَضَلَةِ المُسْتَقيمَةِ البَطْنِيَّةِ. تَمْتَدُّ عَلى طُولِ البَطْنِ، مِنْ عَظْمِ العانَةِ نَحْوَ مُقَدِّمَةِ الجِسْمِ. تَدْعَمُ جِدارَ البَطْنِ وَتُساعِدُ في ثَنْيِ الجِذْعِ.',
    en: 'With the skin lifted, look for the rectus abdominis. It runs along the belly from the pubis toward the front of the body. It supports the abdominal wall and helps bend the trunk.'
  },
  Gastrocnemius: {
    ar: 'تَتَبَّعْ عَضَلَةَ بَطْنِ السَّاقِ في الطَّرَفِ الخَلْفِيِّ. تَضيقُ العَضَلَةُ عِنْدَ مُؤَخَّرَةِ السَّاقِ وَتَتَّصِلُ بِوَتَرٍ يَمْتَدُّ نَحْوَ القَدَمِ. تُساعِدُ حَرَكَةُ القَدَمِ عِنْدَ الكاحِلِ الضِّفْدَعَ عَلى الدَّفْعِ أَثْناءَ القَفْزِ.',
    en: 'Follow the gastrocnemius along the back of the hind leg. It narrows into a tendon that runs toward the foot. This muscle moves the foot at the ankle and helps the frog push off during a jump.'
  },
  Heart: {
    ar: 'اِبْحَثْ عَنِ القَلْبِ في مُقَدِّمَةِ تَجْويفِ الجِسْمِ، أَمامَ الكَبِدِ. لِقَلْبِ الضِّفْدَعِ ثَلاثُ حُجُراتٍ: أُذَيْنانِ يَسْتَقْبِلانِ الدَّمَ، وَبُطَيْنٌ يَدْفَعُهُ إِلى الدَّوْرَةِ الدَّمَوِيَّةِ.',
    en: 'Find the heart near the front of the body cavity, ahead of the liver. A frog heart has three chambers. The two atria receive blood, and the single ventricle pumps it out into circulation.'
  },
  Lungs: {
    ar: 'اُنْظُرْ إِلى الرِّئَتَيْنِ عَلى جانِبَيِ القَلْبِ. هُما كِيسانِ مَرِنانِ يَدْخُلُ إِلَيْهِما الهَواءُ. يَنْتَقِلُ الأُكْسِجينُ مِنَ الهَواءِ إِلى الدَّمِ، وَيَنْتَقِلُ ثاني أُكْسيدِ الكَرْبونِ في الاتِّجاهِ المُعاكِسِ.',
    en: 'Look to either side of the heart for the paired lungs. These flexible sacs fill with air. Oxygen moves from the air into the blood, while carbon dioxide moves in the opposite direction.'
  },
  Liver: {
    ar: 'يَقَعُ الكَبِدُ خَلْفَ القَلْبِ. لاحِظْ فُصوصَهُ في مُقَدِّمَةِ تَجْويفِ الجِسْمِ. يُنْتِجُ الكَبِدُ الصَّفْراءَ الَّتي تُساعِدُ في هَضْمِ الدُّهونِ، وَتَخْزُنُها المَرارَةُ.',
    en: 'Find the liver behind the heart. Notice how its lobes occupy the front of the body cavity. The liver makes bile, which helps break down fats, and the gallbladder stores it.'
  },
  Digestive_01: {
    ar: 'تَتَبَّعْ مَسارَ الطَّعامِ مِنَ المَريءِ إِلى المَعِدَةِ. ثُمَّ تابِعْ إِلى الأَمْعاءِ الدَّقيقَةِ المُتَلَفِّفَةِ، حَيْثُ تُمتَصُّ المُغَذِّياتُ. يَنْتَهي المَسارُ بِالأَمْعاءِ الغَليظَةِ ثُمَّ المَذْرَقِ.',
    en: 'Trace the path of food from the esophagus into the stomach. Continue through the coils of the small intestine, where nutrients are absorbed. The path ends at the large intestine and then the cloaca.'
  },
  Kidney: {
    ar: 'اُنْظُرْ خَلْفَ الأَمْعاءِ لِتَرَى الكُلْيَتَيْنِ بِجِوارِ العَمودِ الفِقْرِيِّ. تَرْشَحُ الكُلْيَتانِ الدَّمَ وَتُساعِدانِ في التَّخَلُّصِ مِنَ الفَضَلاتِ، وَفي تَنْظيمِ تَوازُنِ الماءِ وَالأَمْلاحِ.',
    en: 'Look behind the gut for the two elongated kidneys on either side of the spine. They filter the blood, remove wastes, and help regulate the balance of water and salts.'
  },
  Testicle: {
    ar: 'في هذِهِ العَيِّنَةِ الذَّكَرِيَّةِ، لاحِظِ الخُصْيَتَيْنِ قُرْبَ الطَّرَفِ الأَمامِيِّ لِلكُلْيَتَيْنِ. قَارِنْ شَكْلَهُما المُسْتَديرَ بِشَكْلِ الكُلْيَتَيْنِ المُسْتَطيلِ. تُنْتِجُ الخُصْيَتانِ الحَيَواناتِ المَنَوِيَّةَ.',
    en: 'In this male specimen, look for the paired testes near the front of the kidneys. Compare their rounded shape with the elongated kidneys. The testes produce sperm.'
  },
  Brain: {
    ar: 'اِنْتَقِلْ إِلى الرَّأْسِ لِتَرَى الدِّماغَ داخِلَ الجُمْجُمَةِ. يُعالِجُ الدِّماغُ المَعْلوماتِ الحِسِّيَّةَ وَيُنَسِّقُ الحَرَكَةَ. تَتَبَّعِ اتِّصالَهُ بِالحَبْلِ الشَّوْكِيِّ عِنْدَ مُؤَخَّرَةِ الرَّأْسِ.',
    en: 'Move to the head and look at the brain inside the skull. It processes sensory information and coordinates movement. At the back of the head, follow its connection to the spinal cord.'
  },
  Urostyle: {
    ar: 'اِخْتِمْ بِفَحْصِ الهَيْكَلِ العَظْمِيِّ. اُنْظُرْ إِلى العَظْمِ الطَّويلِ بَيْنَ نِصْفَيِ الحَوْضِ، عِنْدَ نِهايَةِ العَمودِ الفِقْرِيِّ. يُسَمَّى هَذا العَظْمُ الأُورُوسْتايْلَ، وَهُوَ جُزْءٌ مِنْ بِنْيَةِ الحَوْضِ الَّتي تَدْعَمُ القَفْزَ.',
    en: 'Finish with the skeleton. Look for the long bone between the two halves of the pelvis at the back of the spine. Called the urostyle, it forms part of the pelvic structure that supports jumping.'
  }
};
