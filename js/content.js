/* Default site content.
   This is what the page shows when the CMS (Supabase) is not connected,
   and what the admin "Publish defaults" button seeds into the database.
   Each top-level key is one editable section in /admin. */
window.MCS_DEFAULTS = {
  site: {
    name: "Muscat Commercial Services",
    shortName: "MCS",
    tagline: "Construction, fit-out and building maintenance in Muscat",
    seoDescription:
      "Muscat Commercial Services LLC builds, fits out and maintains villas, apartment buildings, offices and retail units across Muscat, Oman."
  },

  hero: {
    headline: "Built right. Kept running.",
    intro:
      "We build villas and multi-storey buildings, fit out shops and offices, and look after them for years afterwards. Every contract is signed off by our founding engineer, and you deal with him directly.",
    primaryCta: "Request a quote",
    secondaryCta: "See our projects",
    stats: [
      { value: "16+", label: "years building in Oman" },
      { value: "98%", label: "of projects handed over on time" },
      { value: "24/7", label: "maintenance support" }
    ]
  },

  services: [
    {
      "title": "Building construction",
      "summary": "Villas and multi-storey residential and commercial buildings, from structure to handover.",
      "details": [
        "Villas, compounds and apartment buildings",
        "Multi-storey commercial blocks",
        "Site supervision and subcontractor management",
        "Handover with as-built documentation"
      ],
      "figures": [
        {
          "value": "7",
          "label": "projects personally managed"
        },
        {
          "value": "9",
          "label": "storeys in the tallest building"
        },
        {
          "value": "98%",
          "label": "handed over on time"
        }
      ],
      "covers": [
        "Setting out, excavation and groundworks",
        "Foundations and reinforced concrete frames",
        "Blockwork, plastering and floor screeding",
        "Roof slabs and waterproofing",
        "External works, interlock and boundary walls",
        "MEP first-fix and second-fix coordination",
        "Internal and external finishing",
        "Joint inspection and a clean handover"
      ],
      "why": [
        {
          "title": "Sixteen years on Oman sites",
          "text": "Every project is planned and supervised by an engineer who has delivered villas and multi-storey buildings in Muscat since 2009."
        },
        {
          "title": "One point of accountability",
          "text": "The same engineer plans the job, supervises it on site and signs it off at handover, with no hand-offs between departments."
        },
        {
          "title": "On-time, on-budget delivery",
          "text": "A written programme, material schedules and monthly progress reports follow the job from excavation to final finish."
        }
      ]
    },
    {
      "title": "Building maintenance",
      "summary": "Planned and reactive maintenance for offices, retail, warehouses, apartments and villas.",
      "details": [
        "Annual maintenance contracts (AMC)",
        "Complaints attended within 24 hours",
        "Tenant follow-up and visit reports",
        "Subcontractor coordination"
      ],
      "figures": [
        {
          "value": "24h",
          "label": "response to reported faults"
        },
        {
          "value": "~25",
          "label": "buildings under our care"
        },
        {
          "value": "24/7",
          "label": "emergency support"
        }
      ],
      "covers": [
        "Scheduled preventive maintenance visits",
        "24-hour response to reported faults",
        "Plumbing, electrical and general repairs",
        "AC servicing and filter cleaning",
        "Painting touch-ups and finishing",
        "Pest control and disinfection",
        "Annual safety and condition reports",
        "Annual maintenance contract management"
      ],
      "why": [
        {
          "title": "Every complaint attended within 24 hours",
          "text": "Faults are logged, diagnosed and repaired on site, and each repair is checked and signed off after the call-out."
        },
        {
          "title": "Around 25 buildings under direct care",
          "text": "Five buildings for Trading and Investment Establishment, and about twenty for Oman70 Holding LLC and Measurement Trading LLC."
        },
        {
          "title": "Subcontractors managed for you",
          "text": "We coordinate and follow up the lift, fire system, air conditioning and pest control contractors."
        },
        {
          "title": "Talk to the engineer directly",
          "text": "The founder handles every maintenance contract personally, from the first assessment to the technicians on site."
        }
      ]
    },
    {
      "title": "Interior fit-out",
      "summary": "Partitions, ceilings, flooring, joinery and finishing for shops, offices and homes.",
      "details": [
        "Gypsum and decorative ceilings",
        "Partitions and flooring",
        "Custom joinery",
        "Retail unit fit-outs"
      ],
      "figures": [
        {
          "value": "5",
          "label": "Qube Mall retail units"
        },
        {
          "value": "Turn-key",
          "label": "fit-out packages"
        },
        {
          "value": "Spotless",
          "label": "handover standard"
        }
      ],
      "covers": [
        "Metal stud partitions and drywall",
        "Black-out and decorative ceilings",
        "Floor tiling, screeding and levelling",
        "Joinery, display shelving and reception counters",
        "Glazed frontages and shopfronts",
        "Track and architectural lighting",
        "Wall panelling, CNC feature screens and painting",
        "Clean handover, ready to trade"
      ],
      "why": [
        {
          "title": "Delivered while you stay open",
          "text": "Noise, access and working hours are planned around your trading hours, so the shop or office keeps running."
        },
        {
          "title": "Five retail units at The Qube Mall",
          "text": "Shops 27, 39, 49, 51 and 15, each delivered complete with partitions, ceilings, tiling, joinery, lighting, glazing and finishing."
        },
        {
          "title": "Decorative ceiling specialists",
          "text": "Coffered and recessed ceilings, concealed warm lighting, timber batten detailing, CNC-cut mashrabiya and gold-profile panelling."
        }
      ]
    },
    {
      "title": "MEP and electrical works",
      "summary": "Electrical, mechanical and plumbing systems installed and maintained to code.",
      "details": [
        "Distribution boards and wiring",
        "Lighting and power",
        "Fault finding and repair"
      ],
      "figures": [
        {
          "value": "CDAA",
          "label": "approved fire safety"
        },
        {
          "value": "OEM",
          "label": "manufacturer approved"
        },
        {
          "value": "Tested",
          "label": "certified on handover"
        }
      ],
      "covers": [
        "Distribution boards, sockets and lighting points",
        "Cable routing, conduits and containment",
        "Water supply, drainage and sanitary installation",
        "Pump, water tank and plumbing works",
        "Fire protection and life-safety support",
        "Testing, inspection and safety certification",
        "HVAC mechanical coordination",
        "Ongoing maintenance of all MEP systems"
      ],
      "why": [
        {
          "title": "Approved fire safety works",
          "text": "Fire protection and life-safety installations are covered by Civil Defence and Ambulance Authority approval CDAA-FSA-2025-3391."
        },
        {
          "title": "Authorised by equipment manufacturers",
          "text": "Approval OEM-APP-2025-118 covers authorised installation and servicing of selected HVAC and MEP equipment brands."
        },
        {
          "title": "Tested and documented on completion",
          "text": "Every installation is tested, inspected and documented before handover, so you have a record of what was installed and checked."
        }
      ]
    },
    {
      "title": "HVAC and cooling",
      "summary": "AC installation, servicing and repair, including annual contracts for whole buildings.",
      "details": [
        "Split, ducted and package units",
        "Filter cleaning and gas top-up",
        "Annual AC maintenance contracts"
      ],
      "figures": [
        {
          "value": "Quarterly",
          "label": "servicing included"
        },
        {
          "value": "OEM",
          "label": "approved brands"
        },
        {
          "value": "24/7",
          "label": "breakdown support"
        }
      ],
      "covers": [
        "Split, ducted and package unit installation",
        "Quarterly servicing and filter cleaning",
        "Coil cleaning and performance testing",
        "Gas charging and leak repair",
        "Ductwork fabrication and insulation",
        "Controls and thermostat setup",
        "Emergency breakdown attendance",
        "Annual maintenance contracts"
      ],
      "why": [
        {
          "title": "Cooling that holds through summer",
          "text": "Scheduled servicing, coil checks and performance tests keep systems efficient through the hottest months."
        },
        {
          "title": "Manufacturer-approved servicing",
          "text": "Authorised installation and servicing of selected brands under approval OEM-APP-2025-118."
        },
        {
          "title": "Part of every maintenance plan",
          "text": "AC servicing and filter cleaning are included in all three annual maintenance plans."
        }
      ]
    },
    {
      "title": "Painting and finishing",
      "summary": "Interior and exterior painting, texture and protective coatings.",
      "details": [
        "Interior and exterior repaints",
        "Waterproof and heat-reflective coatings",
        "Touch-ups at tenant changeover"
      ]
    },
    {
      "title": "Plumbing and sanitary",
      "summary": "Leak detection, pipework, washrooms and water tanks.",
      "details": [
        "Leak detection and repair",
        "Washroom renovation",
        "Water tank cleaning"
      ]
    },
    {
      "title": "Pest control",
      "summary": "Scheduled treatments included in our maintenance plans.",
      "details": [
        "General pest treatment",
        "Scheduled visits under AMC"
      ]
    }
  ],

  projects: {
    intro:
      "Buildings personally managed by Eng. Rafiqul Islam in Muscat. Each tower is drawn to its real number of floors.",
    items: [
      { name: "Ghala", type: "Construction", storeys: 9, units: 1, scope: "Nine-storey building, our largest project to date.", image: "" },
      { name: "Mawaleh", type: "Construction", storeys: 6, units: 1, scope: "Six-storey residential building.", image: "" },
      { name: "Wadi Kabir", type: "Construction", storeys: 4, units: 3, scope: "Two villas and a four-storey building.", image: "" },
      { name: "Darsait", type: "Construction", storeys: 4, units: 1, scope: "Four-storey building.", image: "" },
      { name: "Ruwi and Matrah", type: "Construction", storeys: 4, units: 2, scope: "Four-storey buildings in Ruwi and Matrah.", image: "" },
      { name: "Al Amrath", type: "Construction", storeys: 2, units: 8, scope: "Eight villas.", image: "" },
      { name: "The Qube Mall", type: "Fit-out", storeys: 1, units: 5, scope: "Five retail units fitted out: shops 27, 39, 49, 51 and 15.", image: "" }
    ]
  },

  works: [
    { title: "Water leak repair", place: "P39, Ghala", figure: "34", figureLabel: "flats repaired", image: "" },
    { title: "Interlock repair", place: "Ghala", figure: "61", figureLabel: "unit building", image: "" },
    { title: "Washroom renovation", place: "Bank Dhofar, Azaiba", figure: "1", figureLabel: "branch, fully renovated", image: "" },
    { title: "AC maintenance contracts", place: "Al Khoud, Al Manara and more", figure: "6", figureLabel: "buildings under annual contract", image: "" }
  ],

  engineer: {
    name: "Eng. Rafiqul Islam",
    role: "Founder",
    quote:
      "I sign off every contract myself. From the first site visit to the tenth year of maintenance, you have my number and I answer it.",
    body:
      "Before founding MCS in 2025, Eng. Islam spent over 16 years building and maintaining property in Oman: five buildings over three years for Trading and Investment Establishment, and around twenty buildings for Oman70 Holding LLC and Measurement Trading LLC, managing AMCs, subcontractors and tenant follow-up.",
    clients: [
      "Oman70 Holding LLC",
      "Measurement Trading LLC",
      "Trading and Investment Establishment",
      "BTA International Food",
      "Al Manara Residence Camp",
      "Crystal Shine",
      "Bank Dhofar"
    ]
  },

  plans: {
    intro: "Twelve-month plans for owners and facility managers. Pick one, or use the finder to see which fits.",
    currency: "OMR",
    items: [
      {
        name: "Essential Care",
        price: 240,
        visits: "2 visits a year",
        response: "48-hour response",
        responseHours: 48,
        popular: false,
        features: ["General repairs", "Annual safety report"]
      },
      {
        name: "Comprehensive Care",
        price: 540,
        visits: "4 visits a year",
        response: "24-hour response",
        responseHours: 24,
        popular: true,
        features: ["Plumbing and electrical", "General repairs", "HVAC servicing and filter cleaning", "Annual safety report"]
      },
      {
        name: "Premium Care",
        price: 960,
        visits: "Monthly visits",
        response: "4-hour emergency attendance, 24/7",
        responseHours: 4,
        popular: false,
        features: [
          "Unlimited repairs within scope",
          "HVAC, plumbing and electrical",
          "Dedicated account manager",
          "Quarterly reports"
        ]
      }
    ]
  },

  steps: [
    { title: "Site assessment", text: "We visit, measure and photograph the job. The assessment is free and you get a written quote." },
    { title: "Proposal and planning", text: "A fixed scope, price and schedule, agreed before any work starts." },
    { title: "Execution", text: "Our own team on site, supervised by the engineer, with progress updates you can forward." },
    { title: "Handover and support", text: "A clean handover, a visit report, and the same team on call afterwards." }
  ],

  credentials: [
    { label: "Oman Chamber of Commerce (OCCI)", number: "843309", note: "Valid to 19/02/2027" },
    { label: "Commercial Registration (CR)", number: "1597271", note: "" },
    { label: "Tax Card", number: "164711695", note: "" },
    { label: "Tax Identification Number", number: "2212881", note: "" },
    { label: "Municipal Trade Licence", number: "MM-TL-4471902", note: "" },
    { label: "Fire Safety approval", number: "CDAA-FSA-2025-3391", note: "" },
    { label: "Occupational Health and Safety", number: "MOL-OHS-2025-7714", note: "" },
    { label: "Equipment manufacturer approval", number: "OEM-APP-2025-118", note: "" }
  ],

  testimonials: [
    {
      quote: "They finished our office fit-out on the date they promised and kept us updated the whole way through.",
      name: "Ahmed Al Balushi",
      role: "Facilities Manager, Corporate Tower"
    },
    {
      quote: "Problems get fixed quickly, and after every visit I get a clear report of what was done.",
      name: "Fatma Al Hinai",
      role: "Property Owner, Al Khuwair"
    },
    {
      quote: "Tidy handovers every time. We trust them across all of our retail units.",
      name: "Saeed Al Rawahi",
      role: "Retail Operations Manager"
    }
  ],

  faq: [
    { q: "What kinds of property do you work on?", a: "Villas, apartment buildings, offices, retail units, warehouses and staff accommodation, anywhere in Muscat." },
    { q: "How fast do you respond to a breakdown?", a: "Complaints are attended within 24 hours. On the Premium Care plan we attend emergencies within 4 hours, day or night." },
    { q: "Is the site assessment really free?", a: "Yes. We visit, assess the job and send you a written quote with no obligation." },
    { q: "When do you work?", a: "Our office is open Saturday to Thursday, 8 am to 6 pm. Work in occupied buildings can be scheduled around your tenants." },
    { q: "Who does the work?", a: "Our own qualified technicians, supervised by the engineer. Specialist subcontractors are only used where a licence requires it, and we manage them for you." }
  ],

  contact: {
    address: "Ghala Heights, Muscat, Sultanate of Oman",
    phone: "+968 7107 6780",
    whatsapp: "96871076780",
    email: "muscatcommercialservice@gmail.com",
    hoursText: "Saturday to Thursday, 8 am to 6 pm",
    openDays: [6, 0, 1, 2, 3, 4],
    openHour: 8,
    closeHour: 18,
    timezone: "Asia/Muscat",
    mapUrl: "https://maps.google.com/?q=Ghala+Heights+Muscat+Oman"
  }
};