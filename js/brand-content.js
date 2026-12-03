'use strict';

(() => {
  const services = [
    {
      id: 'training',
      title: 'Teacher Training and Professional Development',
      description: 'Interactive workshops that help teachers apply practical strategies in their classrooms.',
      details: [
        'Needs assessment and programme design',
        'Classroom examples, group work and practice',
        'Resources, feedback and follow-up by agreement',
      ],
    },
    {
      id: 'curriculum',
      title: 'Curriculum Development and Academic Planning',
      description:
        'Structured planning and review tools for delivering the curriculum throughout the academic year.',
      details: [
        'Curriculum mapping and term-wise syllabus distribution',
        'Academic calendars, lesson templates and assessment planning',
        'Syllabus tracking and identification of learning gaps',
      ],
    },
    {
      id: 'consultancy',
      title: 'Academic Monitoring and School Consultancy',
      description:
        'Practical systems for academic leaders to review teaching, track progress and plan support.',
      details: [
        'Classroom observation and constructive teacher feedback',
        'Assessment analysis and remedial support',
        'School-specific improvement plans with owners and review dates',
      ],
    },
    {
      id: 'resources',
      title: 'Educational Resources and Teaching Toolkits',
      description: 'Teaching materials that support practice, exploration and participation across subjects.',
      details: [
        'Literacy, mathematics and science toolkits',
        'Downloadable worksheets, presentations and activity guides',
        'Adaptable and picture-based resources for inclusive classrooms',
      ],
    },
    {
      id: 'recruitment',
      title: 'Teacher Recruitment and Registration',
      description:
        'Help schools identify suitable teaching professionals and give candidates a structured way to share their profiles.',
      details: [
        'Candidate registration, shortlisting and interview coordination',
        'Candidate information shared subject to consent',
        'Final selection and appointment remain with the hiring school',
      ],
    },
    {
      id: 'creative',
      title: 'School Themes, Displays and Creative Solutions',
      description:
        'Creative materials and displays for engaging learning spaces, events and school activities.',
      details: [
        'Classroom theme boards, corridor displays and learning corners',
        'School event decorations and student work displays',
        'DIY materials for storytelling, presentations and celebrations',
      ],
    },
  ];
  const gallery = [
    ['theme', 'Classroom theme boards', 'A classroom display organised around a shared learning topic.'],
    [
      'display',
      'School displays',
      'A school display that gives student work and learning goals a clear place.',
    ],
    [
      'reading',
      'Reading corners',
      'An inviting space where learners can choose books and read independently.',
    ],
    ['event', 'Event decorations', 'A coordinated display concept for a school event.'],
    [
      'learning',
      'Creative learning environments',
      'An adaptable classroom space for hands-on learning and group work.',
    ],
    [
      'diy',
      'DIY educational projects',
      'Hands-on activity materials made from readily available classroom supplies.',
    ],
  ].map(([id, title, description], index) => ({
    id,
    title,
    description,
    image: 'concept-' + id,
    alt: [
      'Paper planets and orbit lines on a classroom board',
      'Oak hallway cases displaying student artwork',
      'Low bookshelves and floor cushions in a school reading nook',
      'Fabric arch and paper rosettes in a school hall',
      'Movable stools and clustered worktables in a learning studio',
      'Folded paper solids and a handmade tangram tray',
    ][index],
  }));
  const values = [
    ['Quality', 'Useful, relevant and well-developed educational solutions.'],
    ['Integrity', 'Honesty, transparency and professional responsibility.'],
    ['Collaboration', 'Meaningful improvement happens when schools, teachers and partners work together.'],
    ['Innovation', 'Creative ideas that teachers and school teams can put into practice.'],
    ['Inclusion', 'Meaningful educational opportunities for every learner.'],
    ['Continuous improvement', 'Ongoing learning, reflection and development of educational practice.'],
  ].map(([title, description]) => ({ title, description }));
  const programmes = [
    [
      'Effective Lesson Planning and Classroom Instruction',
      'write measurable learning objectives and structure effective lessons',
      'Build a lesson plan with participation, checks for understanding and differentiated activities.',
      'Teacher Professional Development',
    ],
    [
      "Bloom's Taxonomy and Critical Thinking",
      'use the six levels of Bloom’s Taxonomy in classroom questioning',
      'Design questions and assessments that move learners beyond recall.',
      'Teacher Professional Development',
    ],
    [
      'Classroom Management',
      'establish classroom expectations and routines',
      'Practice responses to common behaviour challenges and design routines that encourage participation.',
      'Classroom Management',
    ],
    [
      'Assessment and Evaluation',
      'use assessment evidence to identify learning gaps',
      'Compare formative and summative assessment and plan feedback and remedial follow-up.',
      'Assessment and Evaluation',
    ],
    [
      'Differentiated Instruction and Inclusive Classrooms',
      'adapt instruction and materials for diverse learning needs',
      'Revise a classroom activity to include different ways to participate and show understanding.',
      'Inclusive Education',
    ],
    [
      'Storytelling and Creative Teaching',
      'use stories to introduce concepts and build vocabulary',
      'Develop a cross-subject storytelling activity that builds listening and communication skills.',
      'Teacher Professional Development',
    ],
  ];
  const resourceCategories = [
    'School Policies and SOPs',
    'Literacy Materials',
    'Mathematics Toolkits',
    'Science Activities',
    'Inclusive Education',
    'School Management Resources',
    'Creative Classroom Materials',
  ];
  const details = {
    profileVersion: 2,
    heroTitle: 'Empowering Educators. Strengthening Schools.',
    tagline: 'Your Complete Educational Solutions Partner',
    heroDescription:
      'Practical support for schools across academic planning, teacher development, learning resources and recruitment.',
    company:
      'Key2School Solutions is an educational support and consultancy company based in Karachi. It brings practical academic planning, professional development, teaching resources and recruitment support together for schools, teachers, parents and learners.',
    mission:
      'Make quality educational support accessible by strengthening teaching, learning and school management.',
    vision:
      'Every school, regardless of size or resources, has access to quality educational guidance and professional support. Every learner has the opportunity to participate and succeed.',
    approach:
      'We first understand a school’s priorities and existing systems. We then work with its leaders and teachers to identify needs, recommend support, help with implementation and review progress.',
    founder: {
      name: 'Naveen Arif',
      designation: 'Founder & Education Consultant',
      bio: 'Naveen Arif has over 20 years of experience in teaching, academic management, school operations, curriculum development and teacher professional development. This work spans early-years classrooms and academic leadership across multi-campus schools, including curriculum oversight, academic monitoring, teacher development, assessment and inclusive education.',
      quote:
        'I believe that every school has the potential to grow and improve. My aim through Key2School Solutions is to bring educational experience, practical solutions and professional support together to help schools strengthen their foundations and achieve their goals.',
    },
    values,
    services,
    gallery,
    phone: '0321-3767392',
    email: 'naveenarif216@gmail.com',
    whatsapp: '923213767392',
    address: 'Karachi, Pakistan',
    social: {},
    footer: 'Academic consultancy, teacher training, educational resources and teacher recruitment.',
  };
  window.K2Brand = Object.freeze({ details, programmes, resourceCategories });
})();
