(() => {
  'use strict';

  const cities = [
    'Lahore',
    'Karachi',
    'Islamabad',
    'Rawalpindi',
    'Faisalabad',
    'Multan',
    'Peshawar',
    'Quetta',
    'Sialkot',
    'Hyderabad',
  ];
  const qualifications = [
    'B.Ed.',
    'M.Ed.',
    'BS Education',
    'MA English',
    'MSc Mathematics',
    'MS Educational Leadership',
    'Montessori Diploma',
    'MBA',
    'BS Computer Science',
    'MPhil Education',
  ];
  const trainingCategories = [
    'Teacher Professional Development',
    'School Leadership',
    'Classroom Management',
    'Early Childhood Education',
    'Curriculum Development',
    'Assessment and Evaluation',
    'Educational Technology',
    'Inclusive Education',
    'School Administration',
    'Human Resource Development',
  ];
  const resourceCategories = [
    'Lesson Plans',
    'Teaching Guides',
    'Worksheets',
    'Assessment Templates',
    'School Policies',
    'School SOPs',
    'Curriculum Planning',
    'Academic Calendars',
    'Attendance Templates',
    'Result Sheets',
    'HR Documents',
    'Teacher Appraisal Forms',
    'School Management Templates',
    'Monitoring and Evaluation',
    'Training Materials',
    'School Improvement Plans',
  ];
  const jobCategories = [
    'School Principal',
    'Vice Principal',
    'Academic Coordinator',
    'Subject Teacher',
    'Primary Teacher',
    'Secondary Teacher',
    'Preschool Teacher',
    'Special Education Teacher',
    'School Administrator',
    'HR Officer',
    'Accountant',
    'IT Officer',
    'Data Entry Officer',
    'School Support Staff',
  ];
  const recruitmentStages = [
    'New Application',
    'Under Review',
    'Shortlisted',
    'Interview Scheduled',
    'Interviewed',
    'Referred to School',
    'Selected',
    'Hired',
    'Rejected',
    'Withdrawn',
  ];
  const givenNames = [
    'Aamina',
    'Ahmad',
    'Areeba',
    'Bilal',
    'Farah',
    'Hamza',
    'Hania',
    'Hassan',
    'Iqra',
    'Kashif',
    'Maham',
    'Maryam',
    'Muneeb',
    'Nadia',
    'Omar',
    'Rabia',
    'Saad',
    'Sana',
    'Usman',
    'Zainab',
  ];
  const surnames = [
    'Abbasi',
    'Baig',
    'Dar',
    'Farooqi',
    'Iftikhar',
    'Khan',
    'Mir',
    'Qureshi',
    'Raza',
    'Sheikh',
  ];
  const schoolNames = [
    'Cedarwell Academy',
    'Mosaic Fields School',
    'Indus Grove School',
    'Westbridge Learning Campus',
    'Blue Atlas College',
    'Horizon Vale School',
    'Juniper Hall Academy',
    'Kohsar Crest Campus',
    'Mehran Oak School',
    'Silver Orchard Academy',
    'Riverglass School',
    'Hillpoint Learning Centre',
    'Crescent Elm Academy',
    'North Lantern School',
    'Acacia Park Campus',
    'Everspring School',
    'Amber Gate Academy',
    'Marigold Ridge School',
    'Maple Harbor College',
    'Falcon Meadow Academy',
    'Brightstone School',
    'Rosewood Terrace Campus',
    'Garden Loom Academy',
    'Willow Court School',
    'Summit Brook College',
  ];
  const trainerDesignations = [
    'Curriculum and Instruction Adviser',
    'School Leadership Coach',
    'Classroom Practice Specialist',
    'Early Years Curriculum Lead',
    'Curriculum Design Consultant',
    'Assessment and Data Adviser',
    'Educational Technology Facilitator',
    'Inclusive Learning Specialist',
    'School Operations Consultant',
    'People and Culture Adviser',
    'Instructional Coaching Lead',
    'School Improvement Consultant',
    'Secondary Education Specialist',
    'Primary Literacy Coach',
    'Professional Learning Facilitator',
  ];
  const trainingModules = [
    [
      'Instructional Coaching for School Teams',
      'plan a conversational coaching cycle',
      'Practice a feedback conversation around evidence from a lesson observation.',
    ],
    [
      'Leading a Whole-School Improvement Cycle',
      'turn school self-evaluation into a focused improvement plan',
      'Set milestones and assign responsibility for a practical ninety-day plan.',
    ],
    [
      'Classroom Culture and Positive Behaviour',
      'teach and reinforce consistent classroom routines',
      'Rehearse responses that help students return to learning with clear expectations.',
    ],
    [
      'Play-Based Learning in the Early Years',
      'connect play invitations to early learning outcomes',
      'Design an observation checklist for a small-group play activity.',
    ],
    [
      'Curriculum Mapping for Academic Leads',
      'sequence subject outcomes across a school year',
      'Audit a curriculum map for gaps, repetition and opportunities for review.',
    ],
    [
      'Assessment for Learning in Practice',
      'use classroom evidence to adapt the next lesson',
      'Write success criteria and compare student responses with a colleague.',
    ],
    [
      'Purposeful Technology in the Classroom',
      'choose tools that reduce workload and support learning',
      'Evaluate an activity using a simple accessibility and privacy checklist.',
    ],
    [
      'Inclusive Classrooms and Differentiation',
      'adapt tasks for learners with varied access needs',
      'Review barriers in a lesson and create a flexible participation plan.',
    ],
    [
      'School Operations and Service Standards',
      'coordinate recurring school operations with clear owners',
      'Build an operations calendar and map a student-facing service from request to resolution.',
    ],
    [
      'Effective Teacher Appraisal Conversations',
      'link professional feedback to development goals',
      'Write constructive feedback and agree a measurable follow-up.',
    ],
    [
      'Practical Mentoring for New Teachers',
      'structure early-career support around manageable goals',
      'Create a six-week mentoring plan with observation and reflection prompts.',
    ],
    [
      'Building High-Performing Middle Leaders',
      'set team priorities informed by classroom evidence',
      'Plan a team meeting that ends with an agreed next step and owner.',
    ],
    [
      'Engagement Routines for Secondary Classrooms',
      'use practical participation checks during lessons',
      'Plan retrieval tasks and structured discussion for a mixed-attainment class.',
    ],
    [
      'Supporting Early Language Through Storytelling',
      'develop language through interactive shared reading',
      'Model useful prompts and design a story-based follow-up activity.',
    ],
    [
      'Designing Coherent Units of Learning',
      'work backwards from a meaningful end-of-unit task',
      'Build a short unit plan that makes important knowledge visible.',
    ],
    [
      'Moderating Student Work',
      'improve consistency in professional judgments',
      'Compare anonymised samples and agree the evidence that supports a grade.',
    ],
    [
      'Digital Planning for School Leaders',
      'make implementation decisions with clear success criteria',
      'Prioritise a digital initiative using a workload and impact matrix.',
    ],
    [
      'Accessible Materials and Learning Environments',
      'identify access barriers in common teaching materials',
      'Adapt a workbook activity and make it easier to navigate.',
    ],
    [
      'Safer and Clearer School Procedures',
      'document roles and escalation in day-to-day procedures',
      'Map the steps and ownership in an after-school collection process.',
    ],
    [
      'Strengthening School Recruitment and Induction',
      'build a structured, role-specific selection process',
      'Create interview criteria and a first-month induction sequence.',
    ],
  ];
  const resourceNames = [
    'Primary English Weekly Lesson Planner',
    'Questioning Techniques for Secondary Teachers',
    'Grade 5 Fractions Practice Pack',
    'Formative Assessment Rubric',
    'Student Attendance Policy',
    'Parent Meeting Procedure',
    'Term Curriculum Mapping Workbook',
    'Whole-School Academic Calendar',
    'Daily Class Attendance Register',
    'Term Result Compilation Workbook',
    'Teacher Role Description Template',
    'Classroom Observation and Appraisal Form',
    'Department Action Tracker',
    'School Monitoring Walkthrough Checklist',
    'Instructional Coaching Workshop Slides',
    'School Improvement Priorities Template',
    'Science Inquiry Lesson Sequence',
    'Differentiation Guide for Class Teachers',
    'Early Years Language Activities',
    'Student Writing Feedback Template',
    'Homework Policy',
    'New Student Admission Procedure',
    'Vertical Curriculum Progression Map',
    'Assessment and Reporting Calendar',
    'Staff Attendance Summary',
    'Subject Progress Record',
    'Teacher Induction Checklist',
    'Appraisal Follow-Up Meeting Record',
    'School Duty Roster',
    'School Review Evidence Log',
    'Inclusive Teaching Workshop Slides',
    'Improvement Review Meeting Agenda',
    'Middle School History Lesson Sequence',
    'Supporting Reluctant Readers',
    'Primary Measurement Practice Pack',
    'Classroom Participation Tracker',
    'Educational Visits Policy',
    'Learning Resource Booking Procedure',
    'Schemes of Work Review Checklist',
    'Term Planning at a Glance',
  ];
  const resourceDescriptions = [
    'Plan activities, learning intentions and evidence of progress in one consistent weekly format.',
    'Use practical examples and prompts to support purposeful conversations in and around the classroom.',
    'Help learners consolidate key ideas through short tasks and guided reflection.',
    'Collect classroom evidence consistently and record prompts for improvement.',
    'Adapt clearly defined expectations, responsibilities and review dates to your own school.',
    'Document who owns each step in a repeatable process, with room for local review.',
    'Map outcomes and lesson sequences across subject areas and terms.',
    'Coordinate school events, academic deadlines and review dates with a semester overview.',
    'Track attendance consistently and create a simple record for follow-up.',
    'Summarise attainment information across subjects and identify missing entries.',
    'Organise responsibilities, support and review expectations for a school team member.',
    'Record evidence of teaching practice alongside agreed professional development priorities.',
    'Assign owners, set deadlines and record progress in a planning table for the school team.',
    'Collect observations and follow-up actions during a review or monitoring activity.',
    'Facilitate a staff session with structured prompts and a closing reflection activity.',
    'Link improvement priorities to milestones, evidence and responsible school staff.',
  ];
  const resourceFormats = [
    'DOCX',
    'PDF',
    'PDF',
    'DOCX',
    'DOCX',
    'DOCX',
    'XLSX',
    'XLSX',
    'XLSX',
    'XLSX',
    'DOCX',
    'DOCX',
    'XLSX',
    'PDF',
    'PPTX',
    'DOCX',
  ];
  const vacancies = [
    ['School Principal', 0, 10, 220000],
    ['Vice Principal', 1, 7, 150000],
    ['Primary Academic Coordinator', 2, 5, 85000],
    ['English Subject Teacher', 3, 3, 65000],
    ['Primary Homeroom Teacher', 4, 2, 48000],
    ['Secondary Mathematics Teacher', 5, 3, 60000],
    ['Preschool Class Teacher', 6, 1, 42000],
    ['Special Education Teacher', 7, 3, 68000],
    ['School Administrator', 8, 4, 54000],
    ['HR Officer', 9, 3, 65000],
    ['School Accountant', 10, 3, 58000],
    ['School IT Officer', 11, 2, 60000],
    ['Academic Data Entry Officer', 12, 1, 36000],
    ['School Reception Assistant', 13, 1, 36000],
    ['Campus Principal', 0, 10, 200000],
    ['Vice Principal, Student Affairs', 1, 7, 145000],
    ['Secondary Academic Coordinator', 2, 5, 92000],
    ['Physics Subject Teacher', 3, 4, 74000],
    ['Primary Classroom Teacher', 4, 2, 48000],
    ['Secondary Computer Science Teacher', 5, 3, 65000],
    ['Montessori Lead Teacher', 6, 3, 56000],
    ['Learning Support Teacher', 7, 2, 64000],
    ['Admissions and Operations Administrator', 8, 4, 58000],
    ['School HR and Induction Officer', 9, 3, 62000],
    ['Finance and Accounts Officer', 10, 4, 65000],
    ['Educational Technology Officer', 11, 3, 68000],
    ['Student Records Assistant', 12, 1, 38000],
    ['Library Support Assistant', 13, 1, 37000],
    ['Urdu Subject Teacher', 3, 3, 58000],
    ['Primary Literacy Coordinator', 2, 5, 80000],
  ];
  const jobQualifications = [
    'MS Educational Leadership',
    'MPhil Education',
    'M.Ed.',
    'MA English',
    'B.Ed.',
    'MSc Mathematics',
    'Montessori Diploma',
    'BS Education',
    'MBA',
    'MBA',
    'B.Com.',
    'BS Computer Science',
    'Intermediate',
    'Intermediate',
  ];
  const workTypes = ['Full-time', 'Part-time', 'Contract'];
  const inquiryTopics = [
    [
      'General',
      'Service information for a new campus',
      'We would like to discuss how your consultancy supports a campus preparing for its first academic year.',
    ],
    [
      'Training',
      'School-wide workshop on formative assessment',
      'Could you share options for a workshop for 24 teachers in the coming term? We would prefer delivery on campus.',
    ],
    [
      'Resource',
      'Editable curriculum planning template',
      'We are looking for a planning tool covering curriculum outcomes, resources and term reviews.',
    ],
    [
      'Recruitment',
      'Support with upcoming staff recruitment',
      'We would like help narrowing a candidate shortlist and coordinating first-round interviews.',
    ],
    [
      'Partnership',
      'School improvement partnership',
      'We are interested in a termly partnership that includes a review of teaching practice and leadership support.',
    ],
    [
      'Training',
      'Classroom management development day',
      'Our school is planning a professional learning day with a focus on daily routines and positive classroom culture.',
    ],
  ];

  const testimonialQuotes = [
    [
      'Principal',
      'The coaching workshop gave us a shared language for lesson feedback. We used it with every department the following week.',
    ],
    [
      'Academic Director',
      'Our curriculum leads left with a plan they could discuss with their teams. The follow-up helped us keep the work moving through the term.',
    ],
    [
      'School Administrator',
      'The induction checklist made it easier to coordinate classroom visits, access requests and mentor meetings for new staff.',
    ],
    [
      'Head of Primary',
      'We appreciated the examples from real classroom routines. It was easy for colleagues to try one small change and compare what happened.',
    ],
    [
      'Campus Director',
      'Recruitment support helped us define the role and build a consistent shortlist. That saved our leadership team several meetings.',
    ],
    [
      'Head of Early Years',
      'The storytelling session gave teachers simple ways to invite more children into the discussion. We built the prompts into weekly planning.',
    ],
    [
      'Principal',
      'Our middle leaders could see how to connect a meeting agenda to an improvement priority. We now end meetings with a named owner and due date.',
    ],
    [
      'Learning Support Lead',
      'The facilitator gave us time to review our materials and make them more accessible before sharing them across the campus.',
    ],
    [
      'School Owner',
      'Their team understood how busy a school can be during admissions. The proposed recruitment schedule worked around our existing dates.',
    ],
    [
      'Subject Lead',
      'Comparing student work with colleagues helped us agree what good progress looks like. The next round of feedback was much more focused.',
    ],
    [
      'Vice Principal',
      'The operations templates helped us see which responsibilities were unclear. Our staff agreed a clearer process in one planning session.',
    ],
    [
      'Professional Learning Lead',
      'The programme gave our experienced teachers a structure for mentoring new colleagues through their first half term.',
    ],
    [
      'HR Manager',
      'The appraisal materials made the conversation easier to prepare and gave the teacher a clear goal to revisit one month later.',
    ],
    [
      'School Director',
      'We wanted a manageable improvement plan for a growing campus. The workshops helped us set three priorities we could actually review.',
    ],
    [
      'Academic Coordinator',
      'The team adapted the training to our schedule and included examples from the subjects our teachers had asked about.',
    ],
  ];
  const questions = [
    [
      'Who does Key2School Solutions work with?',
      'We support school leaders, teachers, administrative teams and education professionals, including individual applicants and multi-campus institutions.',
    ],
    [
      'How do I register for a training programme?',
      'Open the programme, check the date and remaining seats, then complete the registration form. The confirmation page displays a demonstration reference number.',
    ],
    [
      'Are trainings available online?',
      'Programme pages show whether delivery is online or at a physical venue. School teams can request a delivery mode on the customized training form.',
    ],
    [
      'Can you design training for my school?',
      'Yes. Tell us about your training topic, staff, schedule and delivery preferences using the customized school training form.',
    ],
    [
      'How can I check the training venue?',
      'The programme details list the delivery city and venue. Online programmes show the delivery mode and scheduling information in the same section.',
    ],
    [
      'Do you provide certificates?',
      'Check the certification section on the programme details page for the type of certificate associated with that session.',
    ],
    [
      'How can I check the cost of a programme?',
      'Fees are displayed in Pakistani rupees on the programme card and details page. The demo registration flow has no payment step.',
    ],
    [
      'What happens when a programme fills up?',
      'The programme page displays its availability and closes the registration form when its seats are filled.',
    ],
    [
      'What documents are available in the resource library?',
      'The library includes sample school policies, planning templates, teaching guides, assessment materials and administrative workbooks.',
    ],
    [
      'Can I preview a resource before downloading it?',
      'Open the resource details to see the description and preview. The file format and sample size appear with the download controls.',
    ],
    [
      'What does premium access mean in the resource library?',
      'Premium labels show how the catalogue could distinguish paid materials. Downloads in this demonstration use harmless sample documents.',
    ],
    [
      'Can I request a resource that is missing from the library?',
      'Yes. Describe the document you need, who will use it and any preferred file format in the resource request form.',
    ],
    [
      'How do I apply for a vacancy?',
      'Check the vacancy details and use Apply Now to open the application form for that position. A reference number appears after submission.',
    ],
    [
      'Can I register my interest before a suitable vacancy opens?',
      'Yes. Use Submit Your CV to create a general profile and specify the positions and locations you are interested in.',
    ],
    [
      'Which CV files does the demo accept?',
      'The demonstration form accepts PDF files up to 5 MB and retains only mock file metadata. Use a fictional file and fictional contact details.',
    ],
    [
      'Can I apply twice for the same vacancy?',
      'Each email address can be used once per vacancy. You can use the same demo email to apply for a different open vacancy.',
    ],
    [
      'How can schools request recruitment support?',
      'Complete Hire School Staff with the vacancy, contact, qualification and joining details so the demonstration recruitment team can review the request.',
    ],
    [
      'Do job listings show compensation?',
      'Vacancy cards and details show a salary range in Pakistani rupees alongside employment type, qualifications and experience.',
    ],
    [
      'How do I discuss an ongoing school partnership?',
      'Use the contact form and describe your institutional goals, school size and preferred timeline.',
    ],
    [
      'Does the demo send emails or contact candidates?',
      'Email confirmations are simulated. The demonstration does not send messages, collect payments or store CV contents.',
    ],
  ];

  function recordId(prefix, index) {
    return prefix + '-' + String(index + 1).padStart(3, '0');
  }

  function demoName(index) {
    return (
      givenNames[index % givenNames.length] +
      ' ' +
      surnames[(Math.floor(index / givenNames.length) * 3 + index) % surnames.length]
    );
  }

  function mockPhone(index) {
    return '+92 000 000' + String(index).padStart(4, '0');
  }

  function makeSeed() {
    const now = new Date();
    const day = (offset) => new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate() + offset));
    const date = (offset) => day(offset).toISOString().slice(0, 10);
    const timestamp = (offset) => {
      const value = day(offset);
      value.setUTCHours(9, 0, 0, 0);
      return value.toISOString();
    };
    const titles = [
      'Teacher',
      'Lead Teacher',
      'Academic Coordinator',
      'School Administrator',
      'Vice Principal',
    ];
    const schools = schoolNames.map((name, index) => ({
      id: recordId('SCH', index),
      name,
      city: cities[index % cities.length],
      contact: demoName(index + 21),
      email: 'school-' + (index + 1) + '@example.com',
      phone: mockPhone(3000 + index),
      status: index < 22 ? 'Active' : ['Pending', 'Active', 'Inactive'][index - 22],
      notes:
        index % 4 === 0
          ? ['School leadership requested a follow-up around the next term planning meeting.']
          : [],
      createdAt: timestamp(-300 + index * 5),
    }));
    const trainers = trainerDesignations.map((designation, index) => ({
      id: recordId('TRN', index),
      name: demoName(index + 103),
      designation,
      bio:
        'Based in ' +
        cities[index % cities.length] +
        ', ' +
        demoName(index + 103) +
        ' leads professional development on ' +
        trainingCategories[index % trainingCategories.length].toLowerCase() +
        '. Sessions give school teams time to work through realistic examples and plan how to follow up on learning.',
      city: cities[index % cities.length],
    }));
    const training = trainingModules.map(([title, objective, activity], index) => {
      const categoryIndex = index % trainingCategories.length;
      const trainer = trainers[index >= 10 && categoryIndex < 5 ? categoryIndex + 10 : categoryIndex];
      const mode = [2, 6, 10, 14, 17].includes(index) ? 'Online' : 'Physical';
      const eventDay = index < 13 ? 7 + index * 5 : -230 + (index - 13) * 31;
      return {
        id: recordId('TR', index),
        title,
        category: trainingCategories[categoryIndex],
        city: trainer.city,
        mode,
        date: date(eventDay),
        deadline: date(eventDay - 2),
        schedule:
          mode === 'Online'
            ? [
                '3:00 p.m. PKT · Welcome and school examples',
                '4:00 p.m. PKT · Guided activity',
                '5:15 p.m. PKT · Planning and feedback',
              ]
            : [
                '9:00 a.m. PKT · Welcome and school examples',
                '10:30 a.m. PKT · Guided workshop',
                '1:30 p.m. PKT · Practice, action planning and feedback',
              ],
        duration: ['1 day', '2 days', '3 hours'][mode === 'Online' ? 2 : index % 2],
        fee: [6500, 12000, 5500, 7200, 9000][index % 5],
        capacity: index === 12 ? 10 : 24 + (index % 4) * 6,
        trainerId: trainer.id,
        description:
          title +
          ' is a practical programme for education professionals who want to ' +
          objective +
          '. Participants discuss examples, develop an applied plan and identify a next step for their own school.',
        objectives: [
          'Learn to ' + objective + '.',
          'Translate the workshop activity into a plan that can be applied in your school.',
          'Agree evidence for reviewing progress with a colleague.',
        ],
        outline: [
          'Opening discussion and examples from school practice.',
          activity,
          'Action planning, peer feedback and a review of next steps.',
        ],
        audience:
          categoryIndex === 1 || categoryIndex >= 8
            ? 'School leaders, coordinators and operations staff'
            : 'Classroom teachers, subject leads and academic coordinators',
        eligibility:
          'Current or aspiring education professionals. Bring a classroom or school example you can discuss.',
        venue:
          mode === 'Online'
            ? 'Live online workshop'
            : 'Key2School Professional Learning Centre, ' + trainer.city,
        certificate: 'A certificate of participation is available upon completion.',
        status: index === 11 ? 'Draft' : index === 19 ? 'Archived' : 'Published',
        image: ['workshop', 'leadership', 'classroom', 'team', 'planning'][index % 5],
        createdAt: timestamp(Math.min(-7 - index, eventDay - 28)),
      };
    });
    const resources = resourceNames.map((title, index) => {
      const categoryIndex = index % resourceCategories.length;
      return {
        id: recordId('RES', index),
        title,
        category: resourceCategories[categoryIndex],
        format: resourceFormats[categoryIndex],
        description: resourceDescriptions[categoryIndex],
        size: [
          '24 KB',
          '68 KB',
          '92 KB',
          '30 KB',
          '36 KB',
          '42 KB',
          '31 KB',
          '29 KB',
          '26 KB',
          '34 KB',
          '25 KB',
          '32 KB',
          '27 KB',
          '58 KB',
          '158 KB',
          '28 KB',
        ][categoryIndex],
        access: index % 5 === 4 ? 'Premium' : 'Free',
        downloads: 0,
        status: index === 38 ? 'Draft' : index === 39 ? 'Archived' : 'Published',
        createdAt: timestamp(-13 - index * 4),
      };
    });
    const jobResponsibility = [
      'Set academic priorities, coach school leaders and review progress on school improvement.',
      'Coordinate campus routines and support the principal with teaching and pastoral oversight.',
      'Lead curriculum planning, coordinate assessment and coach staff across year groups.',
      'Plan subject lessons, assess student work and contribute to department planning.',
      'Teach a primary class, track progress and communicate constructively with parents.',
      'Deliver secondary lessons, prepare learners for assessment and monitor progress.',
      'Plan play-based activities and maintain informative records of children’s development.',
      'Adapt learning activities and agree consistent student support with teachers and parents.',
      'Coordinate school facilities, admissions administration and daily operational schedules.',
      'Support recruitment, maintain accurate staff records and coordinate onboarding.',
      'Prepare monthly reconciliations and maintain records for budget and fee reporting.',
      'Maintain school devices and support staff with technology used for teaching and operations.',
      'Update student records, check entries and prepare routine enrolment reports.',
      'Maintain an organised service area and respond to everyday requests from staff and families.',
    ];
    const jobs = vacancies.map(([title, categoryIndex, years, salaryMin], index) => {
      const school = schools[(index * 7) % 22];
      return {
        id: recordId('JOB', index),
        title,
        category: jobCategories[categoryIndex],
        schoolId: school.id,
        city: school.city,
        experience: years + '+ years',
        qualification: jobQualifications[categoryIndex],
        type: index % 8 === 6 ? 'Part-time' : index % 8 === 7 ? 'Contract' : 'Full-time',
        salaryMin,
        salaryMax: salaryMin + Math.round((salaryMin * 0.36) / 1000) * 1000,
        deadline: date(index < 23 ? 7 + index * 2 : 22 - index * 2),
        description:
          school.name +
          ' is seeking a ' +
          title.toLowerCase() +
          ' to join its team in ' +
          school.city +
          '. This position works with staff and school leaders to deliver consistent support during the academic year.',
        responsibilities: [
          jobResponsibility[categoryIndex],
          'Contribute to planning meetings and keep clear records of agreed outcomes.',
        ],
        benefits: [
          'Structured induction and ongoing professional development',
          'Paid leave in accordance with school policy',
        ],
        status: index === 27 ? 'Draft' : index === 29 ? 'Archived' : 'Published',
        createdAt: timestamp(-1 - index * 5),
      };
    });
    const jobsTakingApplications = jobs.filter((job) => job.status === 'Published');
    const candidates = Array.from({ length: 100 }, (_, index) => {
      const position = vacancies[index % vacancies.length];
      const name = demoName(index);
      const status = recruitmentStages[(index * 3 + Math.floor(index / 6)) % recruitmentStages.length];
      const createdAt = timestamp(-((index * 11) % 175) - 1);
      const city = cities[(index * 3 + Math.floor(index / 7)) % cities.length];
      const job =
        jobsTakingApplications.find((vacancy) => vacancy.category === jobCategories[position[1]]) ||
        jobsTakingApplications[index % jobsTakingApplications.length];
      const history = [{ status: recruitmentStages[0], date: createdAt }];
      if (status !== recruitmentStages[0]) {
        history.unshift({ status, date: timestamp(-((index * 11) % 175)) });
      }
      return {
        id: recordId('CAN', index),
        name,
        email: 'candidate-' + (index + 1) + '@example.com',
        phone: mockPhone(1000 + index),
        city,
        qualification:
          index % 4 === 0 ? qualifications[index % qualifications.length] : jobQualifications[position[1]],
        experience: 1 + ((index * 7) % 19) + ' years',
        designation: titles[index % titles.length],
        position: jobCategories[position[1]],
        specialization: [
          'English',
          'Mathematics',
          'School Operations',
          'Educational Leadership',
          'Early Years',
          'Computer Science',
          'Learning Support',
        ][index % 7],
        preferredCity: index % 5 === 0 ? cities[(index + 1) % cities.length] : city,
        type: workTypes[index % workTypes.length],
        salary: position[3] + (index % 4) * 5000,
        cover:
          'I am interested in contributing to an education team in ' +
          city +
          '. My experience includes setting clear goals, supporting colleagues and reviewing outcomes together.',
        status,
        createdAt,
        notes:
          index % 11 === 0
            ? ['Recruiter reviewed the candidate’s experience and identified a suitable next step.']
            : [],
        interviews: ['Interview Scheduled', 'Interviewed'].includes(status)
          ? [
              {
                date: date(status === 'Interview Scheduled' ? 3 + (index % 10) : -1 - (index % 7)),
                time: '11:00',
                location: 'Online',
                notes: 'First-round discussion with the recruitment team',
              },
            ]
          : [],
        referrals: ['Referred to School', 'Selected', 'Hired'].includes(status)
          ? [
              {
                schoolId: job.schoolId,
                jobId: job.id,
                createdAt: history[0].date,
              },
            ]
          : [],
        history,
        cv: { name: 'sample-cv-' + (index + 1) + '.pdf', type: 'application/pdf', size: 38000 + index * 183 },
      };
    });
    const applications = candidates
      .filter((candidate, index) => index % 5 !== 4 || candidate.referrals.length)
      .map((candidate, index) => {
        const job =
          jobs.find((item) => item.id === candidate.referrals[0]?.jobId) ||
          jobsTakingApplications.find(
            (item) =>
              item.category === candidate.position && item.deadline >= candidate.createdAt.slice(0, 10),
          ) ||
          jobsTakingApplications[index % 22];
        const createdAt = [candidate.createdAt, job.createdAt].sort().pop();
        const history = [{ status: recruitmentStages[0], date: createdAt }];
        if (candidate.status !== recruitmentStages[0]) {
          history.unshift({
            status: candidate.status,
            date: [candidate.history[0].date, createdAt].sort().pop(),
          });
        }
        return {
          id: recordId('APP', index),
          candidateId: candidate.id,
          jobId: job.id,
          schoolId: job.schoolId,
          email: candidate.email,
          status: candidate.status,
          createdAt,
          history,
        };
      });
    const registrationPrograms = training.filter(
      (program, index) => program.status === 'Published' && index !== 12,
    );
    const registrations = Array.from({ length: 150 }, (_, index) => {
      const program =
        index < 10 ? training[12] : registrationPrograms[(index - 10) % registrationPrograms.length];
      const city = program.mode === 'Online' ? cities[index % cities.length] : program.city;
      const school = schools.find((item) => item.city === city);
      const status =
        index < 10 ? 'Confirmed' : ['Confirmed', 'Confirmed', 'Pending', 'Confirmed', 'Cancelled'][index % 5];
      const programPublished = Math.ceil((new Date(program.createdAt) - day(0)) / 86400000);
      const registrationDeadline = Math.round((new Date(program.deadline) - day(0)) / 86400000);
      const registrationDate = Math.max(
        programPublished,
        Math.min(-1 - (index % 16), registrationDeadline - 1 - (index % 12)),
      );
      const finished = program.date < date(0);
      return {
        id: recordId('REG', index),
        trainingId: program.id,
        name: demoName(index + 36),
        email: 'participant-' + (index + 1) + '@example.com',
        phone: mockPhone(2000 + index),
        institution: school.name,
        designation: titles[index % titles.length],
        city,
        qualification: qualifications[index % qualifications.length],
        experience: 1 + (index % 15) + ' years',
        requirements: index % 17 === 0 ? 'Please share materials ahead of the session.' : '',
        status,
        attendance:
          status === 'Confirmed' && finished ? (index % 7 === 0 ? 'Absent' : 'Present') : 'Unmarked',
        createdAt: timestamp(registrationDate),
      };
    });
    const inquiryStatuses = ['New', 'In Progress', 'Responded', 'Resolved', 'Closed'];
    const inquiries = Array.from({ length: 30 }, (_, index) => {
      const school = schools[index % schools.length];
      const [type, subject, message] = inquiryTopics[index % inquiryTopics.length];
      const status = inquiryStatuses[index % inquiryStatuses.length];
      const createdAt = timestamp(-1 - index * 3);
      const history = [{ status: 'New', date: createdAt }];
      if (status !== 'New') {
        history.unshift({ status, date: timestamp(-index * 3) });
      }
      return {
        id: recordId('INQ', index),
        schoolId: school.id,
        type,
        name: school.contact,
        email: school.email,
        phone: school.phone,
        institution: school.name,
        subject,
        message,
        status,
        priority: ['Normal', 'High', 'Low'][index % 3],
        notes:
          index % 3 === 0
            ? ['Confirm the requirements and preferred timeframe during the first follow-up.']
            : [],
        history,
        createdAt,
      };
    });
    const recruitmentInquiries = inquiries.filter((item) => item.type === 'Recruitment');
    const recruitmentRequests = Array.from({ length: 20 }, (_, index) => {
      let inquiry = recruitmentInquiries[index];
      const school = inquiry ? schools.find((item) => item.name === inquiry.institution) : schools[index];
      const job = jobs.find((item) => item.schoolId === school.id) || jobs[index];
      if (!inquiry) {
        const status = inquiryStatuses[index % inquiryStatuses.length];
        const createdAt = timestamp(-index * 7);
        inquiry = {
          id: recordId('INQ', inquiries.length),
          schoolId: school.id,
          type: 'Recruitment',
          name: school.contact,
          email: school.email,
          phone: school.phone,
          institution: school.name,
          subject: 'Staffing request for ' + job.title,
          message: 'Please help our school team screen applicants and prepare a shortlist.',
          status,
          priority: 'Normal',
          notes: [],
          history: [{ status, date: createdAt }],
          createdAt,
        };
        inquiries.push(inquiry);
      }
      return {
        id: recordId('REQ', index),
        schoolId: school.id,
        inquiryId: inquiry.id,
        institution: school.name,
        name: school.contact,
        email: school.email,
        phone: school.phone,
        city: school.city,
        position: job.title,
        vacancies: 1 + (index % 3),
        qualification: job.qualification,
        experience: job.experience,
        salary: 'PKR ' + job.salaryMin.toLocaleString('en-PK') + '–' + job.salaryMax.toLocaleString('en-PK'),
        employmentType: job.type,
        message:
          'Please support our team with initial screening and a shortlist for ' +
          job.title.toLowerCase() +
          '. Interviews will take place in ' +
          school.city +
          '.',
        joiningDate: date(30 + index * 4),
        status: inquiry.status,
        createdAt: inquiry.createdAt,
      };
    });
    const testimonials = testimonialQuotes.map(([designation, quote], index) => ({
      id: recordId('TST', index),
      name: schools[index].contact,
      designation,
      institution: schools[index].name,
      quote,
    }));
    const faq = questions.map(([question, answer], index) => ({
      id: recordId('FAQ', index),
      question,
      answer,
    }));
    const team = [
      [
        'Aaliya Iqbal',
        'Managing Director',
        'Aaliya leads our consultancy practice and works with school leadership teams on organisational planning and long-term development.',
      ],
      [
        'Daniyal Rauf',
        'Head of School Improvement',
        'Daniyal helps schools translate review findings into practical improvement plans and supports leaders through implementation.',
      ],
      [
        'Sahar Abbas',
        'Professional Learning Lead',
        'Sahar designs staff development programmes around the realities of classrooms, school schedules and professional learning teams.',
      ],
      [
        'Mariam Aslam',
        'Recruitment Lead',
        'Mariam works with schools to define vacancies, structure shortlisting and support candidates through each stage of the process.',
      ],
      [
        'Zahir Siddiq',
        'Resources and Curriculum Lead',
        'Zahir develops practical planning and assessment materials with teachers, curriculum specialists and school administrators.',
      ],
      [
        'Nimra Malik',
        'School Partnerships Manager',
        'Nimra coordinates programmes with partner schools and keeps day-to-day communication and follow-up on schedule.',
      ],
    ].map(([name, designation, bio], index) => ({ id: recordId('TEAM', index), name, designation, bio }));
    const categories = Object.entries({
      training: trainingCategories,
      resources: resourceCategories,
      jobs: jobCategories,
    }).flatMap(([module, names]) =>
      names.map((name, index) => ({
        id: recordId('CAT-' + module.toUpperCase(), index),
        module,
        name,
      })),
    );
    const roles = [
      ['Super Admin', ['*']],
      ['HR Manager', ['dashboard', 'jobs', 'candidates', 'recruitment', 'schools', 'inquiries', 'reports']],
      ['Recruitment Officer', ['dashboard', 'jobs', 'candidates', 'recruitment', 'schools', 'inquiries']],
      ['Training Manager', ['dashboard', 'training', 'registrations', 'categories', 'inquiries', 'reports']],
      ['Resource Manager', ['dashboard', 'resources', 'categories', 'inquiries', 'reports']],
      ['Content Editor', ['dashboard', 'content']],
    ].map(([name, modules], index) => ({ id: recordId('ROLE', index), name, modules }));
    const users = roles.map((role, index) => ({
      id: recordId('AD', index),
      name: index === 0 ? 'Demo Administrator' : team[index].name,
      email: index === 0 ? 'admin@example.com' : 'staff-' + (index + 1) + '@example.com',
      roleId: role.id,
      status: 'Active',
    }));
    const downloads = [];
    resources
      .filter((item) => item.status === 'Published')
      .forEach((resource, index) => {
        const count = ((index * 7) % 29) + 3;
        for (let occurrence = 0; occurrence < count; occurrence++) {
          const age = Math.floor((day(0) - new Date(resource.createdAt)) / 86400000);
          downloads.push({
            id: recordId('DL', downloads.length),
            resourceId: resource.id,
            category: resource.category,
            createdAt: timestamp(-((occurrence * 13 + index * 3) % age)),
          });
        }
        resource.downloads = count;
      });
    const content = [
      {
        id: 'site',
        heroTitle: 'Empowering Educators. Strengthening Schools. Transforming Education.',
        heroDescription:
          'Professional training, educational resources and recruitment solutions designed to help schools and education professionals achieve excellence.',
        company:
          'Key2School Solutions is an education consultancy working with school leaders, teachers and education professionals across Pakistan. We bring together professional learning, practical school resources and specialist recruitment. Our team draws on experience in classroom teaching, school leadership, curriculum development and school operations.',
        mission:
          'To strengthen education teams through relevant professional development, practical resources and thoughtful recruitment support.',
        vision:
          'Schools across Pakistan have the expertise, materials and teams they need to give every learner a strong education.',
        services: [
          {
            title: 'Training and Professional Development',
            description:
              'Build confidence in teaching, leadership and school operations through practical programmes shaped around the work educators do every day.',
          },
          {
            title: 'School Resources and Support',
            description:
              'Find adaptable materials for planning, assessment and school management, or request a document tailored to your school.',
          },
          {
            title: 'School Recruitment and Jobs',
            description:
              'Find education opportunities or work with our team to define a vacancy, assess candidates and plan the next step.',
          },
        ],
        stats: {
          'Partner Schools': 25,
          'Teachers Trained': 1240,
          'Training Programs Delivered': 85,
          'Successful Job Placements': 180,
          'Educational Resources': 40,
        },
        phone: mockPhone(9000),
        email: 'hello@example.com',
        address: 'Professional Learning Centre, Lahore, Pakistan',
        social: {
          linkedin: 'https://example.com/?channel=linkedin',
          facebook: 'https://example.com/?channel=facebook',
          instagram: 'https://example.com/?channel=instagram',
        },
        footer:
          'Professional learning, school resources and recruitment support for the education community in Pakistan.',
        privacy:
          'This website is an interactive demonstration of Key2School Solutions. Use fictional details when trying a form.\n\nDemo records are stored in the browser to show how information moves between the public site and administration panel. CV uploads retain sample file metadata only. Information entered in a form stays in this browser unless an administrator exports it.\n\nYou can clear the demonstration records by resetting demo data in the administration panel or deleting this site’s storage in your browser.',
        terms:
          'Key2School Solutions provides this demonstration so schools and education professionals can review proposed services and workflows. Programme schedules, vacancies, partner names and sample documents are fictional.\n\nA demonstration submission does not create a booking, employment application or commercial agreement. No payment is processed. Documents are provided as examples for review and adaptation.',
      },
    ];
    const settings = [
      { id: 'site', name: 'Key2School Solutions', email: content[0].email, maintenance: false },
    ];

    return {
      training,
      trainers,
      resources,
      jobs,
      candidates,
      applications,
      registrations,
      schools,
      inquiries,
      recruitmentRequests,
      testimonials,
      faq,
      team,
      categories,
      roles,
      users,
      downloads,
      newsletter: [],
      audit: [],
      content,
      settings,
    };
  }

  window.K2Seed = makeSeed;
})();
