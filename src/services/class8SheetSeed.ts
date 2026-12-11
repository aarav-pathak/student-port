import type { SchoolGrade } from '@/types/domain'

type Class8SheetRecord = {
  rollNo: string
  studentName: string
  fatherName: string
  motherName: string
  admissionNo: string
  unitTest2: [number | null, number | null, number | null, number | null, number | null, number | null, number | null, number | null]
  halfYearly: [number | null, number | null, number | null, number | null, number | null, number | null, number | null, number | null]
  art: SchoolGrade | null
}

// Subject order: English, Hindi, Mathematics, Science, S.St, Computer, G.K., Sanskrit.
export const CLASS8_SHEET_SEED: Class8SheetRecord[] = [
  { rollNo: '1', studentName: 'Akriti Singh', fatherName: 'Dharmveer', motherName: 'Anuradha', admissionNo: '2024/290', unitTest2: [16, 16, 7, 11, 12, 17, 0, 15], halfYearly: [55, 61, 17, null, 38, 26, 13, 31], art: 'A' },
  { rollNo: '2', studentName: 'Akshat Kasaudhan', fatherName: 'Rahul Gupta', motherName: 'Kirti Gupta', admissionNo: '2022/91', unitTest2: [17, 13, 11, 15, 20, 18, 13, 18], halfYearly: [72, 78, 50, 65, 66, 32, 33, 60], art: 'B' },
  { rollNo: '3', studentName: 'Aniket Singh', fatherName: 'Shiv Vijay Singh', motherName: 'Archana Singh', admissionNo: '2024/262', unitTest2: [12, 16, 7, 13, 16, 18, 11, 18], halfYearly: [40, 65, 28, 32, 36, 22, 23, 52], art: 'B' },
  { rollNo: '4', studentName: 'Aman Gupta', fatherName: 'Dinesh Gupta', motherName: 'Tilka Gupta', admissionNo: '2022/63', unitTest2: [17, 20, 12, 17, 18, 20, 14, 19], halfYearly: [78, 79, 48, 73, 74, 40, 23, 76], art: 'A' },
  { rollNo: '5', studentName: 'Ayansh Mishra', fatherName: 'Jitendra K. Mishra', motherName: 'Pinki Mishra', admissionNo: '2022/105', unitTest2: [17, 14, 9, 16, 16, 19, 8, 18], halfYearly: [65, 58, 27, 51, 45, 31, 20, 47], art: 'B' },
  { rollNo: '6', studentName: 'Deepak Singh', fatherName: 'Vikram Singh', motherName: 'Lata Singh', admissionNo: '2024/246', unitTest2: [16, 20, 12, 11, 18, 19, 17, 20], halfYearly: [68, 75, 43, 52, 57, 24, 42, 56], art: 'A' },
  { rollNo: '7', studentName: 'Kirti Chaudhary', fatherName: 'Abhilash Kumar', motherName: 'Saroj Kumari', admissionNo: '2021/40', unitTest2: [19, 16, 11, 20, 17, 20, 12, 17], halfYearly: [78, 70, 56, 78, 69, 30, 28, 75], art: 'A' },
  { rollNo: '8', studentName: 'Mahi Yadav', fatherName: 'Chandilal Yadav', motherName: 'Sumanlata', admissionNo: '2023/142', unitTest2: [17, 19, 16, 13, 15, 19, 15, 17], halfYearly: [60, 65, 27, 45, 50, 38, 14, null], art: 'A' },
  { rollNo: '9', studentName: 'Pari Dixit', fatherName: 'Rohit Dixit', motherName: 'Mohani Dixit', admissionNo: '2024/298', unitTest2: [17, 19, 12, 9, 18, 17, 7, 16], halfYearly: [63, 70, 27, 44, 48, 29, 5, 46], art: 'B' },
  { rollNo: '10', studentName: 'Pranav', fatherName: 'Jag Prasad Yadav', motherName: 'Mamta Yadav', admissionNo: '2023/134', unitTest2: [16, 20, 14, 18, 19, 20, 16, 19], halfYearly: [66, 80, 53, 57, 75, 44, 50, 79], art: 'B' },
  { rollNo: '11', studentName: 'Preetam Singh', fatherName: 'Raj Kumar Singh', motherName: 'Rama Singh', admissionNo: '2023/173', unitTest2: [17, 19, 7, 9, 11, 18, 7, 16], halfYearly: [33, 59, 13, 27, 41, 19, 20, 38], art: 'B' },
  { rollNo: '12', studentName: 'Pinki Singh', fatherName: 'Karan Singh', motherName: 'Hema Singh', admissionNo: '2024/313', unitTest2: [11, 16, 7, 14, 12, 18, 13, 17], halfYearly: [47, 57, 29, 35, 30, 19, 8, 44], art: 'A' },
  { rollNo: '13', studentName: 'Rishabh Mishra', fatherName: 'Dharmendra Mishra', motherName: 'Babli Mishra', admissionNo: '2022/122', unitTest2: [9, 13, 7, 7, 8, 17, 10, 11], halfYearly: [35, 48, 11, 34, 22, 15, 23, 22], art: 'B' },
  { rollNo: '14', studentName: 'Satyarth Singh', fatherName: 'Ram Gopal', motherName: 'Vinita Devi', admissionNo: '2022/72', unitTest2: [20, 20, 12, 20, 20, 20, 18, 18], halfYearly: [78, 76, 40, 80, 76, 42, 44, 77], art: 'B' },
  { rollNo: '15', studentName: 'Shagun Tomar', fatherName: 'Bhanu Pratap Tomar', motherName: 'Kalpana Tomar', admissionNo: '2025/381', unitTest2: [15, 14, 11, 15, 16, 19, 16, 18], halfYearly: [68, 69, 29, 56, 53, 14, 27, 44], art: 'A' },
  { rollNo: '16', studentName: 'Utkarsh Mishra', fatherName: 'Vijay Mishra', motherName: 'Aradhana Mishra', admissionNo: '2022/126', unitTest2: [19, 16, 10, 15, 18, 19, 11, 19], halfYearly: [69, 71, 35, 53, 44, 29, 35, 61], art: 'B' },
  { rollNo: '17', studentName: 'Yuvraj Gupta', fatherName: 'Ritesh Gupta', motherName: 'Annu Gupta', admissionNo: '', unitTest2: [18, 20, 10, 20, 19, 19, null, 18], halfYearly: [67, 70, 27, 64, 72, 34, 44, 66], art: 'B' },
  { rollNo: '18', studentName: 'Jay Karan', fatherName: 'Vinay Prakash', motherName: 'Poonam Devi', admissionNo: '2024/330', unitTest2: [15, 14, 7, 10, 13, 15, 13, null], halfYearly: [null, 49, 15, 40, 27, null, 8, null], art: 'C' },
  { rollNo: '19', studentName: 'Mohd. Ibraheem', fatherName: 'Sayyad Jamal', motherName: 'Farzana', admissionNo: '2025/347', unitTest2: [16, 9, 10, 12, 14, 16, 7, 10], halfYearly: [44, 73, 11, 44, 27, 12, 34, 21], art: 'B' },
  { rollNo: '20', studentName: 'Vinayak Gupta', fatherName: 'Dev K. Gupta', motherName: 'Arti Gupta', admissionNo: '2026/426', unitTest2: [17, 19, 15, 13, 17, 19, 16, 17], halfYearly: [78, 73, 46, 63, 61, 42, 45, 79], art: 'B' },
  { rollNo: '21', studentName: 'Nitin Yadav', fatherName: 'Rajkumar Yadav', motherName: 'Rajkumari Yadav', admissionNo: '2026/458', unitTest2: [9, 16, 11, 9, 9, 19, 10, 12], halfYearly: [59, 74, 20, 25, 36, 18, 15, 46], art: 'A' },
  { rollNo: '22', studentName: 'Ujjwal Saini', fatherName: 'Shyam Bhawan Saini', motherName: 'Nirmala Saini', admissionNo: '2026/461', unitTest2: [11, 15, 7, 12, 8, 14, 9, null], halfYearly: [27, 56, 12, 21, 17, 14, 2, 35], art: 'B' },
  { rollNo: '23', studentName: 'Ansh Prasad', fatherName: 'Madhusudan Prasad', motherName: 'Sumitra Prasad', admissionNo: '2026/478', unitTest2: [11, 9, 7, 8, 11, 14, 9, 14], halfYearly: [34, 57, 11, 36, 27, 18, 17, 30], art: 'B' },
]
