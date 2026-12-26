/* Reference Minefield: every author, title, journal and DOI below is invented for practice.
   real: [authors (year), title, journal and pages, DOI, notes that look odd but are fine]
   fake: level 1 fails two checks or more, level 2 fails only one. */
window.MF_DATA = {
  real: [
    ['Adeyemi, F. & Stone, L. (2021)', 'Short quizzes and long-term memory in first-year courses', 'Classroom Evidence Review, 8(2), 101–117', '10.0000/cer.2021.0802'],
    ['Bianchi, R. (2019)', 'Reading on paper and on screens: a small comparison', 'Journal of Everyday Learning, 14(1), 22–39', '10.0000/jel.2019.022'],
    ['Chowdhury, N., Ortiz, P. & Lind, A. (2023)', 'Detecting leaf disease from phone photos', 'Applied Vision Letters, 6(4), 310–324', '10.0000/avl.2023.310'],
    ['Dahl, M. (1974)', 'Methods for Field Interviews', 'Northgate Press', '', { doi: 'No DOI. Normal for a book from 1974.', jr: 'Publisher found' }],
    ['Eze, C. & Hartmann, J. (2020)', 'Water quality in three river towns', 'Regional Environment Notes, 11(3), 77–95', '10.0000/ren.2020.077'],
    ['Farouk, S. (2022)', 'Do students read feedback? An interview study', 'Teaching in Practice, 30(1), 5–21', '10.0000/tip.2022.005'],
    ['Garcia-Moreno, E. & Tran, V. (2018)', 'A simple test for noisy sensors', 'Sensors in Use, 3(2), 88–99', '10.0000/siu.2018.088'],
    ['Haddad, L. (2024)', 'Why my model failed: lessons from one hospital', 'Clinical Data Reports, 9(1), 1–12', '10.0000/cdr.2024.001', { au: 'They match. An unusual title, but it is real.' }],
    ['Ivanova, T. & Mensah, K. (2017)', 'Sleep, screens and exam week', 'Student Health Quarterly, 21(4), 240–255', '10.0000/shq.2017.240'],
    ['Jensen, O. (2021)', 'Shared data, private patients: training models across clinics', 'Clinical Data Reports, 6(2), 130–149', '10.0000/cdr.2021.130'],
    ['Kariuki, W., Bose, D. & Yilmaz, E. (2023)', 'Low-cost soil moisture mapping', 'Regional Environment Notes, 14(1), 14–31', '10.0000/ren.2023.014'],
    ['Lopes, A. (2016)', 'Group work and quiet students', 'Teaching in Practice, 24(3), 199–213', '10.0000/tip.2016.199'],
    ['Mbeki, R. & Olsen, S. (2022)', 'Traffic forecasts with very little data', 'Applied Vision Letters, 5(1), 41–58', '10.0000/avl.2022.041'],
    ['Nakagawa, H. (1988)', 'Counting Small Things: An Introduction to Sampling', 'Harbour Academic', '', { doi: 'No DOI. Normal for a book from 1988.', jr: 'Publisher found' }],
    ['Osei, B. & Romano, G. (2020)', 'Explaining a model’s mistake to a doctor', 'Clinical Data Reports, 5(3), 201–218', '10.0000/cdr.2020.201'],
    ['Petrov, I. (2019)', 'Homework time and family income', 'Classroom Evidence Review, 6(1), 33–52', '10.0000/cer.2019.033'],
    ['Qureshi, Z. & Blom, N. (2024)', 'Finding duplicate records in student databases', 'Data Tools Journal, 2(2), 60–74', '10.0000/dtj.2024.060', { jr: 'Found. A new journal, but it is real.' }],
    ['Rossi, C., Dube, T. & Kaya, M. (2021)', 'Speech tools for learners with strong accents', 'Journal of Everyday Learning, 16(2), 118–136', '10.0000/jel.2021.118'],
    ['Sato, Y. (2018)', 'Walking to school and attention in class', 'Student Health Quarterly, 22(1), 9–24', '10.0000/shq.2018.009'],
    ['Tekle, D. & Moreau, F. (2022)', 'When two labels disagree', 'Data Tools Journal, 1(1), 3–19', '10.0000/dtj.2022.003'],
    ['Usman, A. (2023)', 'Night buses and student safety: a map study', 'Regional Environment Notes, 14(4), 301–317', '10.0000/ren.2023.301'],
    ['Vargas, J. & Nilsen, H. (2020)', 'Battery life of wearable heart sensors', 'Sensors in Use, 5(4), 260–275', '10.0000/siu.2020.260'],
    ['Wekesa, P. (2017)', 'Learning statistics with sports data', 'Classroom Evidence Review, 4(2), 145–160', '10.0000/cer.2017.145'],
    ['Zhou, Q. & Abbott, L. (2024)', 'Small language models for local radio', 'Applied Vision Letters, 7(2), 150–166', '10.0000/avl.2024.150']
  ],
  fake: [
    { l: 1, k: 'journal', a: 'Marlow, T. & Iqbal, S. (2024)', t: 'Sleep and memory in first-year students', j: 'Journal of Global Learning Minds, 12(3), 44–58', d: '10.0000/jglm.2024.044', doi: 'Does not open', jr: 'Not found in any list', au: 'No such paper found', w: 'The journal does not exist, and the DOI opens nothing.' },
    { l: 1, k: 'doi', a: 'Bennett, K. & Rao, P. (2022)', t: 'Federated learning improves all hospital outcomes', j: 'Clinical Data Reports, 7(9), 900–911', d: '10.0000/cdr.2022.900', doi: 'Does not open', jr: 'Found', au: 'No such paper found', w: 'The journal is real, but it never published this paper.' },
    { l: 1, k: 'other', a: 'Novak, E. (2023)', t: 'A complete theory of student motivation', j: 'Teaching in Practice, 31(2), 60–81', d: '10.0000/tip.2023.060', doi: 'Opens a different paper, about storing apples', jr: 'Found', au: 'This author did not write it', w: 'The DOI is real, but it belongs to another paper.' },
    { l: 1, k: 'journal', a: 'Silva, D., Khan, M. & West, R. (2021)', t: 'Deep networks for perfect crop prediction', j: 'International Review of Advanced Everything, 4(1), 1–20', d: '10.0000/irae.2021.001', doi: 'Does not open', jr: 'Not found in any list', au: 'No such paper found', w: 'The journal name sounds big, but it does not exist.' },
    { l: 1, k: 'author', a: 'Okoro, J. & Lindgren, V. (2020)', t: 'Two labels, one truth: agreement in data work', j: 'Data Tools Journal, 1(3), 90–104', d: '10.0000/dtj.2020.090', doi: 'Does not open', jr: 'Found, but it started in 2022', au: 'No such paper found', w: 'The paper is dated 2020. The journal started in 2022.' },
    { l: 1, k: 'doi', a: 'Peters, H. (2024)', t: 'Screens never harm sleep: final proof', j: 'Student Health Quarterly, 28(2), 77–93', d: '10.0000/shq.2024.077', doi: 'Does not open', jr: 'Found', au: 'No such paper found', w: '“Final proof” is a warning sign, and the DOI opens nothing.' },
    { l: 2, k: 'other', a: 'Adeyemi, F. & Stone, L. (2022)', t: 'Weekly quizzes in large science classes', j: 'Classroom Evidence Review, 9(1), 12–30', d: '10.0000/cer.2022.012', doi: 'Opens a different paper, about school lunches', jr: 'Found', au: 'Both are real researchers', w: 'Real authors and a real journal, but the DOI opens another paper.' },
    { l: 2, k: 'author', a: 'Tanaka, R. & Osei, B. (2020)', t: 'Explaining a model’s mistake to a nurse', j: 'Clinical Data Reports, 5(3), 201–218', d: '10.0000/cdr.2020.201', doi: 'Opens a paper with a similar title', jr: 'Found', au: 'Wrong. Other authors, and the title says “doctor”', w: 'A real paper was changed: new first author, new title.' },
    { l: 2, k: 'doi', a: 'Vargas, J. (2023)', t: 'Heart sensors after two years of use', j: 'Sensors in Use, 8(1), 15–29', d: '10.0000/siu.2023.015', doi: 'Does not open', jr: 'Found', au: 'A real researcher in this field', w: 'A real author and journal, but this paper does not exist.' },
    { l: 2, k: 'journal', a: 'Lopes, A. (2019)', t: 'Quiet students in online groups', j: 'Teaching and Practice, 27(2), 88–102', d: '', doi: 'None given. Some papers have none', jr: 'Not found. The real one is “Teaching in Practice”', au: 'A real researcher in this field', w: 'The journal name is one word different from a real one.' },
    { l: 2, k: 'author', a: 'Mensah, K. (2021)', t: 'Exam week and coffee: a diary study', j: 'Student Health Quarterly, 25(3), 180–196', d: '10.0000/shq.2021.180', doi: 'Opens a page with no authors shown', jr: 'Found', au: 'Wrong. This paper is by other people', w: 'The paper is real, but the author was made up.' },
    { l: 2, k: 'other', a: 'Kariuki, W. & Bose, D. (2024)', t: 'Mapping dry soil from the air', j: 'Regional Environment Notes, 15(2), 120–138', d: '10.0000/ren.2024.120', doi: 'Opens a different paper, about bird songs', jr: 'Found', au: 'Both are real researchers', w: 'Everything looks right until you open the DOI.' }
  ]
};
