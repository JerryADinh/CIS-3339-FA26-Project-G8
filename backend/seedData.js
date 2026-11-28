// Sample data used by db_init.js (Task D1).
// Each list has 15+ entries so the DataTable's sorting and pagination (Task F3)
// can be checked with more than one page of rows.
// Records are matched by a natural key so re-running db:init never duplicates them:
//   services -> name, clients -> email, events -> name (all scoped to ORG_ID)

const services = [
  { name: 'General Consultation', description: 'Initial health intake and assessment.', status: 'Active' },
  { name: 'Blood Pressure Screening', description: 'Quick blood pressure check with follow-up guidance.', status: 'Active' },
  { name: 'Diabetes Education', description: 'Classes on managing blood sugar, diet, and medication.', status: 'Active' },
  { name: 'Flu Vaccination', description: 'Seasonal influenza vaccine for adults and children.', status: 'Active' },
  { name: 'Nutrition Counseling', description: 'One-on-one meal planning with a nutrition specialist.', status: 'Active' },
  { name: 'Mental Health Referral', description: 'Screening and referral to local mental health providers.', status: 'Active' },
  { name: 'Prenatal Support', description: 'Education and check-ins for expecting parents.', status: 'Active' },
  { name: 'Dental Screening', description: 'Basic oral health check and referral.', status: 'Active' },
  { name: 'Vision Screening', description: 'Eye exam screening and glasses referral.', status: 'Active' },
  { name: 'Health Insurance Enrollment', description: 'Help applying for Medicaid, CHIP, or marketplace plans.', status: 'Active' },
  { name: 'Smoking Cessation', description: 'Coaching and resources to quit tobacco.', status: 'Active' },
  { name: 'Food Pantry Referral', description: 'Connection to local food assistance programs.', status: 'Active' },
  { name: 'Cholesterol Screening', description: 'Finger-stick cholesterol test with results review.', status: 'Active' },
  { name: 'Senior Wellness Check', description: 'Fall-risk, medication, and mobility review for seniors.', status: 'Active' },
  { name: 'Child Immunizations', description: 'Routine childhood vaccines per CDC schedule.', status: 'Inactive' },
  { name: 'HIV Testing', description: 'Free, confidential rapid HIV testing.', status: 'Active' },
  { name: 'Housing Assistance Referral', description: 'Referral to rental and utility assistance programs.', status: 'Inactive' }
];

const clients = [
  { firstName: 'John', lastName: 'Doe', email: 'johndoe@example.com', phoneNumber: { primary: '5551234567' }, address: { line1: '100 Main St', city: 'Houston', county: 'Harris', zip: '77001' } },
  { firstName: 'Maria', lastName: 'Garcia', email: 'maria.garcia@example.com', phoneNumber: { primary: '5552345678' }, address: { line1: '215 Elm St', city: 'Houston', county: 'Harris', zip: '77002' } },
  { firstName: 'James', lastName: 'Nguyen', email: 'james.nguyen@example.com', phoneNumber: { primary: '5553456789' }, address: { line1: '88 Bellaire Blvd', city: 'Houston', county: 'Harris', zip: '77036' } },
  { firstName: 'Aisha', lastName: 'Johnson', email: 'aisha.johnson@example.com', phoneNumber: { primary: '5554567890' }, address: { line1: '42 Scott St', city: 'Houston', county: 'Harris', zip: '77004' } },
  { firstName: 'Carlos', lastName: 'Hernandez', email: 'carlos.hernandez@example.com', phoneNumber: { primary: '5555678901' }, address: { line1: '730 Airline Dr', city: 'Houston', county: 'Harris', zip: '77022' } },
  { firstName: 'Linh', lastName: 'Tran', email: 'linh.tran@example.com', phoneNumber: { primary: '5556789012' }, address: { line1: '9100 Bissonnet St', city: 'Houston', county: 'Harris', zip: '77036' } },
  { firstName: 'Robert', lastName: 'Williams', email: 'robert.williams@example.com', phoneNumber: { primary: '5557890123' }, address: { line1: '12 Lyons Ave', city: 'Houston', county: 'Harris', zip: '77020' } },
  { firstName: 'Fatima', lastName: 'Ali', email: 'fatima.ali@example.com', phoneNumber: { primary: '5558901234' }, address: { line1: '3300 Hillcroft Ave', city: 'Houston', county: 'Harris', zip: '77057' } },
  { firstName: 'David', lastName: 'Martinez', email: 'david.martinez@example.com', phoneNumber: { primary: '5559012345' }, address: { line1: '601 Telephone Rd', city: 'Houston', county: 'Harris', zip: '77023' } },
  { firstName: 'Grace', lastName: 'Okafor', email: 'grace.okafor@example.com', phoneNumber: { primary: '5550123456' }, address: { line1: '18 Cullen Blvd', city: 'Houston', county: 'Harris', zip: '77004' } },
  { firstName: 'Miguel', lastName: 'Lopez', email: 'miguel.lopez@example.com', phoneNumber: { primary: '5551112222' }, address: { line1: '455 Gessner Rd', city: 'Houston', county: 'Harris', zip: '77024' } },
  { firstName: 'Emily', lastName: 'Chen', email: 'emily.chen@example.com', phoneNumber: { primary: '5552223333' }, address: { line1: '2200 Westheimer Rd', city: 'Houston', county: 'Harris', zip: '77098' } },
  { firstName: 'Samuel', lastName: 'Brown', email: 'samuel.brown@example.com', phoneNumber: { primary: '5553334444' }, address: { line1: '76 Jensen Dr', city: 'Houston', county: 'Harris', zip: '77026' } },
  { firstName: 'Priya', lastName: 'Patel', email: 'priya.patel@example.com', phoneNumber: { primary: '5554445555' }, address: { line1: '1500 Highway 6', city: 'Sugar Land', county: 'Fort Bend', zip: '77478' } },
  { firstName: 'Kevin', lastName: 'Davis', email: 'kevin.davis@example.com', phoneNumber: { primary: '5555556666' }, address: { line1: '901 Main St', city: 'Pasadena', county: 'Harris', zip: '77506' } },
  { firstName: 'Sofia', lastName: 'Ramirez', email: 'sofia.ramirez@example.com', phoneNumber: { primary: '5556667777' }, address: { line1: '320 Broadway St', city: 'Houston', county: 'Harris', zip: '77012' } },
  { firstName: 'Anthony', lastName: 'Wilson', email: 'anthony.wilson@example.com', phoneNumber: { primary: '5557778888' }, address: { line1: '14 Tidwell Rd', city: 'Houston', county: 'Harris', zip: '77016' } }
];

// daysFromToday: negative = past event. Past events within ~60 days show up
// in the dashboard's "recent attendance" chart.
// services / attendees reference the entries above by name / email.
const events = [
  { name: 'Community Health Fair 2026', daysFromToday: 30, services: ['General Consultation', 'Blood Pressure Screening'], attendees: ['johndoe@example.com'] },
  { name: 'Fall Flu Shot Clinic', daysFromToday: -50, services: ['Flu Vaccination'], attendees: ['maria.garcia@example.com', 'james.nguyen@example.com', 'aisha.johnson@example.com', 'robert.williams@example.com'] },
  { name: 'Diabetes Workshop: Week 1', daysFromToday: -45, services: ['Diabetes Education', 'Nutrition Counseling'], attendees: ['carlos.hernandez@example.com', 'linh.tran@example.com', 'david.martinez@example.com'] },
  { name: 'Diabetes Workshop: Week 2', daysFromToday: -38, services: ['Diabetes Education'], attendees: ['carlos.hernandez@example.com', 'linh.tran@example.com'] },
  { name: 'Back-to-School Vision Day', daysFromToday: -33, services: ['Vision Screening', 'Dental Screening'], attendees: ['grace.okafor@example.com', 'samuel.brown@example.com', 'sofia.ramirez@example.com'] },
  { name: 'Senior Wellness Morning', daysFromToday: -27, services: ['Senior Wellness Check', 'Blood Pressure Screening'], attendees: ['robert.williams@example.com', 'kevin.davis@example.com'] },
  { name: 'Insurance Enrollment Night', daysFromToday: -21, services: ['Health Insurance Enrollment'], attendees: ['fatima.ali@example.com', 'miguel.lopez@example.com', 'priya.patel@example.com', 'anthony.wilson@example.com', 'maria.garcia@example.com'] },
  { name: 'Heart Health Screening', daysFromToday: -16, services: ['Cholesterol Screening', 'Blood Pressure Screening'], attendees: ['james.nguyen@example.com', 'emily.chen@example.com'] },
  { name: 'Prenatal Support Group', daysFromToday: -12, services: ['Prenatal Support', 'Nutrition Counseling'], attendees: ['aisha.johnson@example.com', 'sofia.ramirez@example.com'] },
  { name: 'Free HIV Testing Day', daysFromToday: -8, services: ['HIV Testing'], attendees: ['david.martinez@example.com', 'anthony.wilson@example.com', 'kevin.davis@example.com'] },
  { name: 'Mental Health Awareness Talk', daysFromToday: -4, services: ['Mental Health Referral'], attendees: ['emily.chen@example.com', 'fatima.ali@example.com', 'grace.okafor@example.com'] },
  { name: 'Quit Smoking Kickoff', daysFromToday: 7, services: ['Smoking Cessation'], attendees: ['samuel.brown@example.com'] },
  { name: 'Holiday Food Drive', daysFromToday: 14, services: ['Food Pantry Referral'], attendees: [] },
  { name: 'Winter Flu Shot Clinic', daysFromToday: 21, services: ['Flu Vaccination'], attendees: [] },
  { name: 'Healthy Cooking Demo', daysFromToday: 40, services: ['Nutrition Counseling'], attendees: [] },
  { name: 'New Year Wellness Expo', daysFromToday: 45, services: ['General Consultation', 'Cholesterol Screening', 'Vision Screening'], attendees: [] },
  { name: 'Spring Dental Day', daysFromToday: 75, services: ['Dental Screening'], attendees: [] }
];

module.exports = { services, clients, events };
