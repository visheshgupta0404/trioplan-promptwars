export const EVENT_GROUPS=[
  {label:'Education & campus',events:['Workshop / training','Build with AI workshop','Seminar / guest lecture','College / school festival','Hackathon / coding competition','Student orientation','Graduation / convocation','Science fair / project exhibition','Alumni meet']},
  {label:'Business & professional',events:['Conference / summit','Networking meetup','Team-building event','Company offsite','Product launch','Trade show / exhibition','Awards ceremony','Business meeting']},
  {label:'Celebrations & family',events:['Birthday party','Wedding ceremony','Wedding reception','Engagement celebration','Anniversary celebration','Baby shower','Family reunion','Farewell party','Dinner / house party']},
  {label:'Culture & entertainment',events:['Concert / live music','Music festival','Cultural festival','Dance event','Theatre / performance','Art exhibition','Film screening','Book launch']},
  {label:'Community & social impact',events:['Community meetup','Fundraiser / charity event','Volunteering drive','Awareness campaign','Local / religious celebration','Resident association event']},
  {label:'Sports, wellness & outdoors',events:['Sports tournament','School / college sports day','Marathon / fun run','Yoga / wellness session','Fitness bootcamp','Trek / outdoor gathering','Cycling event']},
  {label:'Online & hybrid',events:['Webinar','Virtual workshop','Online conference','Gaming / esports tournament','Online community gathering','Hybrid event']}
] as const;
export const EVENT_TYPES=new Set<string>(EVENT_GROUPS.flatMap(group=>[...group.events]));
