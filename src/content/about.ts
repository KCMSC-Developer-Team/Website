/**
 * Content for the public About page (/[locale]/about).
 *
 * Everything the page shows lives here, so updating names, roles, text or
 * photos never needs a layout change. Photo paths point into /public; a
 * missing file shows a placeholder card (see LeadershipPortrait), so the page
 * is complete before the photos arrive.
 */

export type Person = {
  name: string;
  role: string;
  detail?: string;
  image: string;
};

export const aboutContent = {
  intro:
    "K C Model School and College (KCMSC) is a renowned educational institution near Uttara, at 275 Prembagan, Dakshinkhan, Dhaka-1230.",

  story: [
    "KCMSC was founded in 2014 by a leading industrialist of Bangladesh, Al-Hajj Md. Khosru Chowdhury (CIP), founder of Nipa Group. He dreamt of building an ideal institution that would produce citizens capable of meeting the challenges of the 21st century.",
    "The school is housed in a magnificent ten-storied building. It accommodates students from Play Group to Grade Twelve and offers both Bangla and English Versions of the National Curricula. KCMSC opened its doors on 1 January 2015 with 2,200 students.",
  ],

  storyFacts: [
    { value: "2014", label: "Year founded" },
    { value: "2,200", label: "Students on the first day" },
    { value: "10", label: "Storeys of campus" },
  ],

  learning: {
    intro:
      "Classroom ambiance, student–teacher interaction and teaching methods are all designed to build a lifelong desire to learn.",
    items: [
      {
        title: "Digital classrooms",
        text: "Each spacious classroom is designed for about 30 students, who are encouraged to take an active part in class. Three large digital classrooms have multimedia projectors and smart boards.",
        image: "/kcmsc/facilities/teacher_taking_class.jpg",
      },
      {
        title: "Science and ICT labs",
        text: "Physics, Chemistry, Biology and ICT labs are well equipped and well used, so that learning is practical as well as theoretical.",
        image: "/kcmsc/facilities/chemistry-lab.png",
      },
      {
        title: "Library",
        text: "A rich library and a weekly library class for every student help us inculcate broad-based reading habits.",
        image: "/kcmsc/facilities/students_at_library.jpg",
      },
      {
        title: "Thinking beyond grades",
        text: "We focus not only on grades and results, but also on each student’s critical and analytical thinking.",
        image: "/kcmsc/facilities/ict_olympiad_at_kc.jpg",
      },
    ],
  },

  mission:
    "To enable students to explore their full potential physically, mentally and spiritually, and to make them responsible global citizens.",

  vision:
    "To be a premier institution in Bangladesh, nurturing capable and responsible global citizens ready to excel in the 21st century.",

  growth: [
    {
      title: "Growth with purpose",
      text: "Since its inception, KCMSC has kept a measured and steady pace of growth in student numbers. This conservative approach lets us assess, reflect and plan our future course, avoiding the risks of unplanned, hasty expansion.",
    },
    {
      title: "Ready for any classroom",
      text: "Facilities such as Wi-Fi were developed in a planned, structured way. During the Covid-19 pandemic, KCMSC was one of the very few institutions that ran online classes effectively and regularly.",
    },
    {
      title: "Strong relationships",
      text: "A gradual but carefully defined expansion policy has helped KCMSC build a healthy relationship among its workforce, its students and their guardians.",
    },
  ],

  leadershipIntro:
    "The Chief Advisor has been involved with the institution from its very outset. Experienced educationists serve as principals and vice principals, building a strong senior management team. Teachers are selected on merit through a transparent and fair recruitment process.",

  leaders: [
    {
      name: "Md. Khosru Chowdhury",
      role: "Chairman",
      detail: "K C Model School & College & KC Foundation · Managing Director, NIPA Group",
      image: "/kcmsc/leadership/chairman.jpg",
    },
    {
      name: "Nipa Chowdhury",
      role: "Vice-Chairman",
      image: "/kcmsc/leadership/vice-chairman.jpg",
    },
    {
      name: "Prof. Md. Abdul Baten",
      role: "Principal",
      detail: "Former Principal, Mirzapur & Barishal Cadet College",
      image: "/kcmsc/leadership/principal.jpg",
    },
  ],

  vicePrincipals: [
    {
      name: "Salma Fouzia Noor",
      role: "Vice Principal",
      detail: "Junior Wing",
      image: "/kcmsc/about/administration/salma-fouzia-noor.jpg",
    },
    {
      name: "AKM Mahbub Hasan",
      role: "Acting Vice Principal",
      detail: "Senior Wing · Secondary (English Version) & Higher Secondary",
      image: "/kcmsc/about/administration/akm-mahbub-hasan.jpg",
    },
    {
      name: "Zamiul Farhad Akand",
      role: "Acting Vice Principal",
      detail: "Junior Wing · Junior Section",
      image: "/kcmsc/about/administration/zamiul-farhad-akand.jpg",
    },
  ],

  coordinators: [
    {
      name: "Md. Hossain",
      role: "Acting Co-ordinator",
      detail: "Senior Wing",
      image: "/kcmsc/about/administration/md-hossain.jpg",
    },
    {
      name: "Md. Humayun Kabir",
      role: "Co-ordinator",
      detail: "Senior Wing · Higher Secondary Section",
      image: "/kcmsc/about/administration/md-humayun-kabir.jpg",
    },
    {
      name: "Mohammad Belayet Hossain",
      role: "Acting Co-ordinator",
      detail: "Senior Wing · Secondary Section",
      image: "/kcmsc/about/administration/mohammad-belayet-hossain.jpg",
    },
    {
      name: "Tania Tasmin",
      role: "Co-ordinator",
      detail: "Junior Wing · Pre-Primary Section",
      image: "/kcmsc/about/administration/tania-tasmin.jpg",
    },
    {
      name: "Md. Hafizur Rahman",
      role: "Acting Co-ordinator",
      image: "/kcmsc/about/administration/md-hafizur-rahman.jpg",
    },
    {
      name: "Najmun Nahar",
      role: "Acting Co-ordinator",
      image: "/kcmsc/about/administration/najmun-nahar.jpg",
    },
  ],

  advisors: [
    {
      name: "Brig Gen A.S.M. Mushfiqur Rahman (Retd.), SPP, psc",
      role: "Chief Advisor",
      detail: "Ex Director of Education, Bangladesh Army · Ex Principal, Rajuk Uttara Model College · Ex Principal, Pabna Cadet College",
      image: "/kcmsc/leadership/chief-advisor.jpg",
    },
    {
      name: "Mr. Rezaul Karim Shahin",
      role: "Advisor",
      detail: "The Editor, The Masik Prochar",
      image: "/kcmsc/about/advisory/rezaul-karim-shahin.jpg",
    },
  ],

  trustees: {
    intro:
      "Md. Khosru Chowdhury (President) and Nipa Chowdhury (Vice-President) lead the Trustee Board, supported by the following members.",
    members: [
      {
        name: "Rafiqul Islam Chowdhury",
        role: "Member",
        image: "/kcmsc/about/trustees/rafiqul-islam-chowdhury.jpg",
      },
      {
        name: "Farzana Habib",
        role: "Member",
        image: "/kcmsc/about/trustees/farzana-habib.jpg",
      },
      {
        name: "Dr. Sanjid Chowdhury",
        role: "Member",
        image: "/kcmsc/about/trustees/sanjid-chowdhury.jpg",
      },
      {
        name: "Prof. Md. Abdul Baten",
        role: "Member",
        image: "/kcmsc/about/trustees/abdul-baten.jpg",
      },
    ],
  },

  closing:
    "Today, KCMSC looks forward to constant and uninterrupted growth, and hopes to be an institution able to endure the trying times ahead. We firmly believe that to create a prosperous nation, there is no alternative to building a generation of well-educated citizens who will lead the nation forward.",
};
