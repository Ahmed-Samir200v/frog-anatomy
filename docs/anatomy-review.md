> Review of 2026-12-20, done by an AI assistant against the sources below. **All 14 corrections listed under "Issues" have been applied to `src/js/data.js`**, so the "Current" lines show the old wording. A review by a zoology specialist, above all of the Arabic terms, is still recommended.

# Fact-check: src/js/data.js

Sources (all opened with WebFetch):
- **E** = Ecker/Haslam 1889, https://www.gutenberg.org/cache/epub/77560/pg77560-images.html (and the .txt version)
- **P** = Prikryl et al. 2009, J Anat, https://pmc.ncbi.nlm.nih.gov/articles/PMC2667921 (functions from muscle stimulation in ONE Pyxicephalus, not Rana)
- **L** = Leavey et al. 2024, J Anat, Table 1, https://discovery.ucl.ac.uk/10215334/ (30 species; the table compiles P and Duellman & Trueb, so it is not independent of P). Same table in https://discovery.ucl.ac.uk/10183164/
- **C** = Phlyctimantis walking model 2022, https://pmc.ncbi.nlm.nih.gov/articles/PMC9011185
- **M** = Osteopilus jumping study 2022, https://pmc.ncbi.nlm.nih.gov/articles/PMC9659324
- **U** = urostyle development, https://pmc.ncbi.nlm.nih.gov/articles/PMC7022158
- **J** = https://pmc.ncbi.nlm.nih.gov/articles/PMC5879972 (sacro-urostylar mechanics)
- **F** = male forelimb muscles, https://pmc.ncbi.nlm.nih.gov/articles/PMC3773340/
- **S** = amphibian skin review, https://pmc.ncbi.nlm.nih.gov/articles/PMC9944868/
- **B** = brumation/lipids, https://pmc.ncbi.nlm.nih.gov/articles/PMC10773197
- **R** = eye retraction abstract (Rana pipiens), https://sicb.org/?p=34751
- **T** = toad landing EMG abstract, https://sicb.org/?p=25967
- **Q** = plantaris in jumping, https://pmc.ncbi.nlm.nih.gov/articles/PMC2871832

Method limit: WebFetch returns a small model's extracts, not the raw page (L was read directly). "Confirmed" means such an extract states the claim. Anything supported only by a search snippet, or blocked (403), is counted as NOT verified.

# Issues (14)

## High confidence

### 1. Rectus_abdominus, i
- Current: `القص، ويتصل جزؤها الخارجي بالعضلة الصدرية.` / `Sternum; its outer part continues into the pectoralis.`
- Wrong: the cited source does not insert it on the sternum proper. Median fibres go to the dorsal surface of the xiphisternum; most of the inner part runs on forward as the sternohyoideus. The outer part into the pectoralis is correct.
- Replace: `السطح الظهري للغضروف الرهابي، ويستمر معظم جزئها الداخلي إلى الأمام باسم العضلة القصية اللامية، ويتصل جزؤها الخارجي بالعضلة الصدرية.` / `Dorsal surface of the xiphisternum; most of the inner part continues forward as the sternohyoideus, and the outer part continues into the pectoralis.`
- Source: E, muscle No. 28.

### 2. spinal_nerves, w
- Current: `تخرج على جانبي الحبل الشوكي من الفتحات بين الفقرات.` / `Leave the spinal cord on both sides through the openings between the vertebrae.`
- Wrong: not true of all ten pairs. The ninth leaves between sacrum and urostyle; the tenth leaves through a foramen in the urostyle itself.
- Replace: `تخرج على جانبي الحبل الشوكي من الفتحات بين الفقرات، ما عدا الزوج العاشر الذي يخرج من ثقب في الأوروستايل.` / `Leave the spinal cord on both sides through the openings between the vertebrae, except the tenth pair, which leaves through a foramen in the urostyle.`
- Source: E, Spinal Nerves (canalis coccygeus).

### 3. Urostyle, k
- Current: `نشأ من التحام الفقرات الذيلية، وطوله يقارب طول بقية الفقرات مجتمعة.` / `Formed from fused tail vertebrae, it is almost as long as all the other vertebrae together.`
- Wrong: incomplete origin. Fused caudal vertebrae form only the dorsal part (coccyx); the ventral part is an ossified hypochord. The length claim is confirmed by E.
- Replace: `يتكون من جزأين ملتحمين: عصعص ظهري نشأ من التحام الفقرات الذيلية، وقضيب بطني متعظم يسمى الحبل التحتي (hypochord). وطوله يقارب طول بقية الفقرات مجتمعة.` / `Formed from two fused parts: a dorsal coccyx of fused tail vertebrae and a ventral ossified rod, the hypochord. It is almost as long as all the other vertebrae together.`
- Source: U; length from E.

### 4. Claicle_epistemum_omosternum, n (Arabic/English mismatch)
- Current: `الترقوة والقص الأمامي` / `Clavicle, episternum and omosternum`
- Wrong: English names three structures, Arabic two. The omosternum is missing. (The file itself calls it القص الكتفي under Sternoradialis.)
- Replace: `الترقوة والقص الأمامي والقص الكتفي` / `Clavicle, episternum and omosternum`
- Source: internal comparison; E treats episternum and omosternum as separate pieces.

### 5. Sternoradialis, k (Arabic/English mismatch)
- Current: `تقابل وظيفيًا العضلة ذات الرأسين العضدية في الإنسان.` / `It corresponds to the biceps brachii of humans.`
- Wrong: Arabic says it corresponds *functionally*; English states plain equivalence, which reads as homology. E does say it "evidently represents the biceps of man", so the safe common claim is the functional one.
- Replace: `تقابل وظيفيًا العضلة ذات الرأسين العضدية في الإنسان، فكلتاهما تثني الساعد.` / `It is the functional counterpart of the human biceps brachii: both flex the forearm.`
- Source: internal comparison; E, M. sterno-radialis (powerful flexor of the forearm).
- Confidence: high for the mismatch; homology itself was not checked.

## Medium confidence

### 6. Biceps_femoris, a
- Current: `ثني الساق والمساعدة في رفع الفخذ.` / `Flexes the shank and helps raise the thigh.`
- Wrong: stimulation gives femur RETRACTION plus knee flexion. No source opened supports "raises the thigh".
- Replace: `ثني الساق وسحب الفخذ إلى الخلف.` / `Flexes the shank and draws the thigh backward.`
- Source: P Table 1; L Table 1. Caveat: C found it can switch between protractor and retractor in walking.

### 7. Piriformis, a
- Current: `سحب الفخذ إلى الخلف وإلى أعلى.` / `Draws the thigh backward and upward.`
- Wrong: misses the main reported action, which is on the urostyle: it rotates the urostyle toward the ilium of the active side. P calls the muscle vestigial. A weak thigh action is supported only by a model (C: hip extension; abduction predicted).
- Replace: `تدوير الأوروستايل نحو الحرقفة في الجهة نفسها، وقد تساعد في سحب الفخذ إلى الخلف.` / `Rotates the urostyle toward the ilium of the same side, and may help draw the thigh backward.`
- Source: P Table 1; C.

### 8. Tibialis_anticurlongus, a
- Current: `ثني القدم نحو الساق.` / `Flexes the foot toward the shank.`
- Wrong: sources conflict, and the text gives one side as settled. E: it "extends the foot and flexes the tarsus". L lists tibialis anticus longus under ANKLE EXTENSION and gives dorsiflexion to tibialis anticus brevis. Its dorsal insertion (E) does fit flexion of the tarsus, so do not simply reverse the text.
- Replace (E's wording): `ثني الكاحل وبسط القدم بحسب إيكر، وتصنفها مراجع حديثة ضمن باسطات الكاحل.` / `Flexes the tarsus and extends the foot according to Ecker; some modern work groups it with the ankle extensors.`
- Source: E No. 130; L Table 1.

### 9. Peroneous, a
- Current: `بسط الساق وثني القدم، وعملها قريب من الظنبوبية الأمامية.` / `Extends the shank and flexes the foot, acting much like the tibialis anticus.`
- Wrong: knee extension is confirmed (M, L). "Flexes the foot" is doubtful: M reports no ankle moment in the flexion-extension plane. The comparison with tibialis anticus is E's.
- Replace: `بسط الساق عند الركبة. ويرى إيكر أن عملها قريب من الظنبوبية الأمامية.` / `Extends the shank at the knee. Ecker considered its action similar to that of the tibialis anticus.`
- Source: M; L Table 1; E No. 132.

### 10. eye_lid, w
- Current: `عند حافة العين من الأمام والأسفل.` / `At the front and lower margin of the eye.`
- Wrong: describes only the lower lid. There is also an upper lid, closely attached to the eyeball and moving with it. Harmless if the mesh shows only the lower lid, but the entry is titled "Eyelid".
- Replace: `جفن علوي ملتصق بالمقلة يتحرك معها، وجفن سفلي أكبر وأكثر حركة.` / `An upper lid, attached to the eyeball and moving with it, and a larger, movable lower lid.`
- Source: E, Appendages of the Eye. E treats the nictitating membrane AS the lower lid, which fits "continuous with the lower lid" in f.

### 11. الكاحل and الورك used for two different things (Arabic term)
- Fields: Tibialis_porticus i/a; Tibialis_anticurlongus i; Astragalus_Calcaneum n/w; Ankle_Cartilage w/f; Adductor_magnus o; Ilium k.
- Current examples: `الطرف الأمامي للكاحل، بوتر يمر خلف الكعب الداخلي.` / `Anterior end of the astragalus, by a tendon passing behind the inner malleolus.`; `الارتفاق العاني والورك، مع جزء من وتر نصف الوترية.` / `Pubic symphysis and ischium, with a part from the semitendinosus tendon.`; `الحرقفتان طويلتان جدًا، وتلتقي الحرقفة والورك والعانة عند الحُق.` / `The ilia are greatly elongated; ilium, ischium and pubis meet at the acetabulum.`
- Wrong: the file uses الكاحل for both the ankle joint and the astragalus bone, and الورك for both the hip joint and the ischium. A student will read "front of the ankle" and "the hip", not the bones that the English names.
- Replace: `الطرف الأمامي لعظم الكاحل، بوتر يمر خلف الكعب الداخلي.`; `الارتفاق العاني وعظم الورك (الإسك)، مع جزء من وتر نصف الوترية.`; `الحرقفتان طويلتان جدًا، وتلتقي الحرقفة والإسك والعانة عند الحُق.` English unchanged. In the other fields write عظم الكاحل wherever English says astragalus.
- Source: internal comparison only. No Arabic terminology reference could be opened.

## Low confidence

### 12. Gracilis_major a; Gracilis_minor a; Sartorious a; Semitendinosus a (knee/hip components)
- Current: `بسط الفخذ وثني الساق.` / `Extends the thigh and flexes the shank.` (major); `تساعد الرشيقة الكبيرة في بسط الفخذ وثني الساق.` / `Assists the gracilis major in extending the thigh and flexing the shank.` (minor); `ثني الساق وسحب الفخذ إلى الأمام والداخل.` / `Flexes the shank and draws the thigh forward and inward.` (sartorius); `ثني الساق وتقريب الفخذ.` / `Flexes the shank and adducts the thigh.` (semitendinosus)
- Issue: P lists gracilis major and minor as femur retraction AND adduction (adduction is missing here) with no knee flexion; sartorius as protraction and adduction with no knee flexion; semitendinosus as knee flexion only. All cross the knee, so knee flexion is anatomically plausible, but it was not confirmed. P tested one non-Rana animal.
- Replace: major `بسط الفخذ وتقريبه، وقد تساعد في ثني الساق.` / `Extends and adducts the thigh, and may help flex the shank.`; minor `تساعد الرشيقة الكبيرة في بسط الفخذ وتقريبه.` / `Assists the gracilis major in extending and adducting the thigh.`; sartorius `سحب الفخذ إلى الأمام والداخل، وقد تساعد في ثني الساق.` / `Draws the thigh forward and inward, and may help flex the shank.`; semitendinosus `ثني الساق.` / `Flexes the shank.`
- Source: P Table 1; C.

### 13. Gluteus, a
- Current: `تحريك الفخذ إلى الأمام وتدويره.` / `Draws the thigh forward and rotates it.`
- Issue: forward movement is confirmed (P, C: iliacus externus, taken here to be E's glutaeus from its origin on the outer ilium; that name match is my inference). Rotation was not found.
- Replace: `تحريك الفخذ إلى الأمام.` / `Draws the thigh forward.`

### 14. Skin_, w (Arabic/English mismatch)
- Current: `يغطي الجسم كله، ويتصل بالعضلات تحته في مواضع محددة فقط فتبقى بينهما أكياس لمفاوية واسعة.` / `Covers the whole body. It is tied to the muscles only along certain lines, leaving wide lymph sacs beneath.`
- Issue: Arabic says "at certain places", English "along certain lines". E describes septa between the sacs, so lines is right.
- Replace: `يغطي الجسم كله، ويتصل بالعضلات تحته على امتداد خطوط محددة فقط، فتبقى بينهما أكياس لمفاوية واسعة.` / English unchanged.
- Source: E, subcutaneous lymph-sacs and septa.

# Verification status per entry

## A. Substantive claims confirmed against an opened source (20)
Veins (E); Ureter (E); muscle [lateral nasal] (E); Depressor_mandibularis (E); Triceps_brachii (E, T); Sternoradialis (E; see issue 5); Extensor_carpi_ulnaris (E, F); Abductor_indicis_longus (E, F); Extensor_carpi_Radialis (E); Flexor_carpi_radialis (E, F); Epitrochleocubitalis (E); Epicondylocubitalis (E); Iliolumbaris (E, P); Coccygeo_iliacus (E, J); Triceps_femoris (E, P, L); Semimembranosus (E, P); Adductor_magnus (E, P); Aductor_longus (E, P); Tibialis_porticus (E, L: ankle extension, so "moves the foot" is right but vague); Extenor_cruris (E, L).

## B. Partly confirmed
| Entry | Confirmed | NOT verified (or see issue) |
|---|---|---|
| Skin_ | lymph sacs (E); f, k (S) | issue 14 |
| eye | six eye muscles (E); k (R, E) | w; sensitivity to movement |
| eye_lid | transparent, tied to lower lid (E) | protection/moistening; issue 10 |
| Teeth_ | upper jaw row, conical, vomerine groups, none below (E) | f |
| Heart | w, f, spiral valve present (E) | valve's role in distributing blood (search snippets only; historically disputed, "helps" is suitably cautious) |
| Arteries | three arches, dorsal aorta (E) | "reach every organ" |
| Brain | divisions, widest part, ten cranial pairs (E) | general function |
| spinal_nerves | ten pairs, two roots, sciatic largest (E) | sensory/motor roles; classic experiments; issue 2 |
| Mouth | glottis opens into it (E) | nostrils, Eustachian tubes, f |
| Tounge | fixed in front (E) | f |
| Lungs | thin sacs, larynx, alveoli (E) | no diaphragm/ribs; mouth-pressure filling |
| Liver | w, lobes (E) | f; "largest of the viscera" |
| Gall_bladder | w, k (E) | f (emulsifying fats) |
| Pancreas | w, k (E) | f |
| Digestive_01 | stomach left, cloaca beneath urostyle and its openings (E) | f |
| Fat | w, seasonal change (E); overwintering and gonad use (B) | finger-like shape |
| Kidney | w, sperm route, yellow adrenals (E) | f |
| Testicle | w, sperm route (E) | testosterone |
| Pterygoldeus, Temporalis | o, i (E) | a (E states none) |
| Mylohyoid | o, i, role in breathing and swallowing (E) | "raises the floor": E says the precise action was not worked out |
| Deltoid | origins, action (E) | deltoid-crest insertion (extract says only "humerus") |
| Anconeus | o (E) | i; a separately from triceps |
| Pectoralis | o, i, draws limbs together (E); landing (T) | "backward" |
| Dorsalis_scapulae, Latissimus_dorsi | o, i (E) | a |
| Extensor_digitorum_communis_longus, Palmaris_longus | o, i (E) | a |
| External_oblique | o, i (E) | a; k (Hyla papers returned 403, snippet only) |
| Rectus_abdominus | o, five inscriptions, outer part (E) | a; linea alba; issue 1 |
| Longissimus_dorsi | o, i (E); extends back (J) | raises head |
| Gluteus | o, i (E); forward (P) | issue 13 |
| Piriformis | o, i (E) | issue 7 |
| Biceps_femoris | o, i, nerve and vessels (E); knee flexion (P) | issue 6 |
| Semitendinosus | o, i, covered by gracilis (E); knee flexion (P) | issue 12 |
| Gracilis_major | o, i (E); thigh extension (P) | issue 12 |
| Gracilis_minor | o, i, tied to skin (E) | tearing; issue 12 |
| Sartorious | o, i (E); thigh action (P) | k; issue 12 |
| Gastrocnemius | o, i (E); ankle extensor (M, Q) | "largest muscle of the shank"; classic preparation |
| Tibialis_anticurlongus | o, i (E) | issue 8 |
| Peroneous | o, i (E); knee extension (M, L) | issue 9 |
| Pelvis_Cartilage | pubis stays cartilage, calcified (E) | rest |
| Ankle_Cartilage | common cartilage at both ends (E) | function |
| Maxilla | two condyles (E) | rest |
| Mandible | no teeth (E) | rest |
| Claicle_epistemum_omosternum | muscle origins (E) | issue 4 |
| Coracoid | w (E) | f |
| Mesosternum_xiphistenum | muscle attachments (E) | "shields the heart" |
| Scapula | glenoid, suprascapula (E) | w |
| Humerus | male inner crest (E) | general function |
| Radius_and_Ulna | fused (E) | f; no rotation |
| Finger_digits | four fingers, rudimentary first digit (E) | f |
| Cervical | no transverse processes, skull facets (E) | "only cervical" |
| Trunk_3, Trunk_4, Trunk_7 | transverse-process lengths (E) | f |
| Trunk_5, Tunk_6 | iliolumbaris attachment (E) | rest |
| Trunk_8 | biconcave body (E) | f |
| Sacral | two facets, ilium joint (E) | force transfer |
| Urostyle | w, length (E); muscle attachment (J) | issue 3 |
| Ilium | V shape, three bones at acetabulum (E) | f |
| Femur | S-curve (E) | f |
| Tibia_and_Fibula | one bone, grooves (E) | f |
| Astragalus_Calcaneum | inner/outer, joined at ends (E) | f |
| Calcar | inner side, rudimentary hallux (E) | digging |
| Toe_digits | five toes, fourth longest (E) | f |

## C. Nothing verified (9)
Flatty_bodies (an identification from the model, not checkable in a text); Calcaneum_and_Astragalus_Muscles; shoulder_Cartilage; Elbo_Cartilage; Palm_Muscle_and_cartilage; Knee_Cartilage; Toe_muscles_and_cartilage; Capus; Trunk_2. Nothing wrong was seen in them.

Arabic terminology: judged by reading only. Searches found no usable Arabic frog-anatomy reference, so no Arabic term is source-confirmed.
