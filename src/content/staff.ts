/**
 * Non-teaching staff shown on /[locale]/staffs. Teachers stay in the database
 * (/teachers). Photos go in public/kcmsc/staff/ using the file names below;
 * a missing photo shows a placeholder card until it is added.
 */

export type StaffMember = {
  name: string;
  role: string;
  detail?: string;
  image: string;
};

export const staffMembers: StaffMember[] = [
  { name: "Shamsun Nahar", role: "Accounts Officer", image: "/kcmsc/staff/shamsun-nahar.jpg" },
  { name: "Md. Noor Hossain", role: "IT Executive", image: "/kcmsc/staff/md-noor-hossain.jpg" },
  { name: "Sayed Md. Shahidul Islam", role: "Head Clerk", image: "/kcmsc/staff/sayed-md-shahidul-islam.jpg" },
  { name: "Rumana Afroze Ruma", role: "Assistant Accountant", image: "/kcmsc/staff/rumana-afroze-ruma.jpg" },
  { name: "Sumiya Akter", role: "Assistant Accountant", image: "/kcmsc/staff/sumiya-akter.jpg" },
  { name: "Rima Uddin", role: "Floor In-charge", image: "/kcmsc/staff/rima-uddin.jpg" },
  {
    name: "Shahnaz Akter",
    role: "Additional Responsibilities",
    detail: "Information Center",
    image: "/kcmsc/staff/shahnaz-akter.jpg",
  },
  {
    name: "Md. Nazmul Hossain",
    role: "Computer Operator",
    detail: "Senior Wing · Bangla Version",
    image: "/kcmsc/staff/md-nazmul-hossain.jpg",
  },
  {
    name: "Omor Faruk",
    role: "Computer Operator",
    detail: "Primary Section",
    image: "/kcmsc/staff/omor-faruk.jpg",
  },
  { name: "Kamroul Hasan", role: "Electrician", image: "/kcmsc/staff/kamroul-hasan.jpg" },
];
