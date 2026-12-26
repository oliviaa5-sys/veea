// Copy for /terms and /privacy. **bold** is supported.
// This is a general starting point, not legal advice: have a lawyer review it, and add the
// registered company name, address, governing law and a privacy email before launch.
export const LEGAL_UPDATED = "December 24, 2026";

export type LegalSection = { id: string; title: string; body: (string | string[])[] };

export const TERMS: LegalSection[] = [
  { id: "agreement", title: "Your agreement with us", body: [
    "By visiting this site, creating an account or doing project work, you agree to these terms and to our Privacy Policy. If you don't agree, please don't use Mauliv.",
    "If you use Mauliv for a company, you confirm that you can accept these terms on its behalf. “You” then means that company too.",
    "Some projects come with their own contract, instructions or confidentiality agreement. If a signed project contract conflicts with these terms, the contract applies to that project.",
  ] },
  { id: "eligibility", title: "Who can use Mauliv", body: [
    "You must be at least 18 years old and legally able to enter a contract. Contributors must live in a country where we currently accept applications and be allowed to do paid work there.",
    "You may not use Mauliv if sanctions or export laws that apply to you or to us prohibit it.",
  ] },
  { id: "account", title: "Your account", body: [
    "Give us accurate information and keep it current. Each person may hold one account, and it can't be shared, sold or transferred.",
    "Keep your sign-in details private. You are responsible for activity on your account, so tell us promptly if you think someone else has used it.",
  ] },
  { id: "verification", title: "Profile and verification", body: [
    "Before we assign work we may check your identity, location, resume and experience. An outside identity provider may run part of this check under its own terms.",
    "False details, borrowed credentials, or having someone else take an assessment or interview for you can lead to rejection or removal from Mauliv.",
  ] },
  { id: "work", title: "Applications, offers and contracts", body: [
    "A listing is an invitation to apply. Applying, passing an assessment or completing your profile does not guarantee work.",
    "An offer sets out the rate, expected hours and any project conditions. A contract starts only when you accept the offer. You're free to decline.",
    "Unless a contract says otherwise, contributors work as independent contractors, not as employees, partners or agents of Mauliv. You decide when and how you work, within the project's deadlines and quality requirements.",
  ] },
  { id: "quality", title: "Doing project work", body: [
    "Follow the project instructions and use your own judgment. In particular:",
    [
      "Do the work yourself. Don't pass it to another person.",
      "Don't use AI tools or automation to produce answers unless the project instructions allow it.",
      "Record time honestly and only for work you actually did.",
      "Tell your project lead if you have a conflict of interest or find a mistake in earlier work.",
    ],
    "We may review, return or reject work that doesn't meet the published instructions, and we'll explain why where we reasonably can.",
  ] },
  { id: "payment", title: "Payment", body: [
    "We pay approved work at the rate and on the schedule in your contract. You are responsible for your own taxes, and we may need tax or payment details before we can pay you.",
    "If a payment looks wrong, contact us as soon as you can. We may hold payment for work under investigation for fraud, and we may correct payments made by mistake.",
  ] },
  { id: "confidentiality", title: "Confidentiality", body: [
    "Project prompts, files, instructions, model outputs and client names are confidential. Use them only for the assigned project. Don't copy them to personal storage, post them publicly or enter them into other AI tools.",
    "This duty continues after the project or your account ends. It doesn't cover information that is already public through no fault of yours, or that the law requires you to disclose.",
  ] },
  { id: "ownership", title: "Who owns what", body: [
    "Mauliv and its licensors own this site, the workspace, our assessments and our brand. We give you a limited, personal right to use them as these terms allow.",
    "Unless your contract says otherwise, you assign the rights in project work to Mauliv or its client once you have been paid for it. You keep the rights in anything you made before or outside the project.",
    "Your profile, resume and messages stay yours. You let us use them to run Mauliv, assess your applications and match you with projects.",
  ] },
  { id: "acceptable-use", title: "Acceptable use", body: [
    "Please don't:",
    [
      "break the law, infringe someone's rights, or harass or deceive others;",
      "scrape the site, probe its security or try to get around access controls;",
      "upload malware or content you have no right to share;",
      "use Mauliv material to build a competing dataset or service;",
      "publish or share assessment questions or answers.",
    ],
    "If you find a security problem, report it to us privately and give us a fair chance to fix it.",
  ] },
  { id: "third-parties", title: "Other services", body: [
    "Mauliv may link to or rely on services we don't control, such as identity checks, hosting and payment providers. Their own terms and privacy policies apply when you use them.",
  ] },
  { id: "ending", title: "Suspension and closing your account", body: [
    "You can stop using Mauliv or ask us to close your account at any time. We may suspend or close an account that breaks these terms, puts others at risk or has been inactive for a long time.",
    "Closing an account doesn't cancel payment owed for approved work, or duties that are meant to last, such as confidentiality.",
  ] },
  { id: "disclaimers", title: "Disclaimers", body: [
    "We provide the site and workspace “as is” and “as available”. As far as the law allows, we make no promises that they will be uninterrupted, error-free or suitable for a particular purpose, or that a certain amount of work will be available.",
    "Articles and examples on this site are general information, not professional advice.",
  ] },
  { id: "liability", title: "Limits on liability", body: [
    "As far as the law allows, Mauliv isn't liable for indirect or consequential losses, or for lost profits, data or opportunities. Our total liability for claims about these terms is limited to the greater of what we paid or owed you in the previous 12 months and US$100.",
    "Nothing in these terms limits liability that can't legally be limited, including liability for fraud, or takes away rights you have as a consumer or worker under local law.",
  ] },
  { id: "indemnity", title: "Claims caused by your actions", body: [
    "If someone brings a claim against Mauliv because you broke these terms, misused project material or infringed their rights, you agree to cover the reasonable losses and costs that result, as far as the law allows.",
  ] },
  { id: "disputes", title: "Disputes and governing law", body: [
    "Talk to us first. Most problems can be settled quickly, and both sides agree to try in good faith for 30 days before starting a formal claim.",
    "The laws of the place where Mauliv is established govern these terms, and its courts will hear any dispute, unless the law where you live gives you the right to use your own.",
  ] },
  { id: "changes", title: "Changes to these terms", body: [
    "We may update these terms as Mauliv develops. We'll change the date at the top and give reasonable notice of any important change. If you keep using Mauliv after a change takes effect, you accept the new terms.",
    "If a court finds one part of these terms unenforceable, the rest still applies.",
  ] },
];

export const PRIVACY: LegalSection[] = [
  { id: "scope", title: "What this policy covers", body: [
    "Mauliv decides how and why the personal information described here is used. When we handle data inside a client's project, that client's instructions and our contract with them may apply instead.",
  ] },
  { id: "collect", title: "Information we collect", body: [
    "Information you give us:",
    [
      "**Account:** your email address and country of residence.",
      "**Profile:** your legal name, photo, phone number, city, time zone, languages, skills, education, experience, equipment, availability and work preferences.",
      "**Resume:** the PDF you upload and the details in it.",
      "**Assessments and interviews:** written answers, scheduling details and, for language assessments, video and audio recordings.",
      "**Project work:** your submissions, ratings, feedback and payment records.",
      "**Messages:** contact forms, support questions and tickets.",
    ],
    "Information collected automatically: basic technical data such as IP address, browser type, pages requested and error logs, which help us run and protect the site.",
    "We also receive the result of an identity check and, where you apply through a client or referral, the details they pass on.",
  ] },
  { id: "identity", title: "Identity checks", body: [
    "A specialist provider, currently Persona, handles identity checks. It may ask for a photo of your ID and a selfie, which can count as biometric information in some places. Its own privacy policy explains how it handles them.",
    "Submit ID documents only through that provider's secure link. Never send them by chat, email or as your resume.",
  ] },
  { id: "use", title: "How we use it", body: [
    "We use personal information to:",
    [
      "create and secure your account;",
      "confirm your eligibility, identity and experience;",
      "match you with projects and manage applications, offers and contracts;",
      "review quality, pay you and keep required records;",
      "answer questions and support requests;",
      "prevent fraud, fix problems and improve Mauliv;",
      "meet legal obligations.",
    ],
    "Depending on where you live, our legal grounds are performing our contract with you, our legitimate interests in running a safe and reliable service, your consent, and legal requirements.",
  ] },
  { id: "decisions", title: "AI and automated decisions", body: [
    "Software may help us sort applications or answer support questions. A person makes the decision to approve or reject your profile, and you can ask us to look at it again.",
    "The support chat may send your question to an AI provider to write a reply, so leave out sensitive information.",
  ] },
  { id: "share", title: "Who we share it with", body: [
    "We don't sell your personal information. We share it only as needed with:",
    [
      "**service providers** that host, secure, verify, pay or support on our behalf;",
      "**clients**, who may see your work, relevant experience and ratings for their project;",
      "**advisers and authorities**, where the law requires it or to protect someone's rights or safety;",
      "**a new owner**, if Mauliv is involved in a merger, sale or reorganization.",
    ],
  ] },
  { id: "cookies", title: "Cookies and browser storage", body: [
    "We use cookies and browser storage that the site needs to work, such as keeping you signed in. If we add optional analytics or advertising cookies, we'll update this policy and ask for your consent where the law requires it.",
  ] },
  { id: "retention", title: "How long we keep it", body: [
    "We keep personal information for as long as your account is active and as long as we need it for the purposes above. Contract and payment records may have to be kept longer for tax, accounting or legal reasons. After that we delete it or remove what identifies you.",
  ] },
  { id: "security", title: "How we protect it", body: [
    "We use technical and organizational safeguards, including encrypted connections and limits on who can see contributor records. No system is completely secure, so use a strong sign-in method and tell us quickly if something looks wrong.",
  ] },
  { id: "transfers", title: "International transfers", body: [
    "Mauliv and its providers may process information in countries other than yours, where privacy laws may differ. When the law requires it, we use recognized safeguards such as standard contractual clauses.",
  ] },
  { id: "rights", title: "Your rights and choices", body: [
    "You can edit most of your details at any time under Profile in the workspace. Depending on where you live, you may also have the right to:",
    [
      "get a copy of your information;",
      "correct or delete it;",
      "limit or object to how we use it;",
      "move it to another service;",
      "withdraw consent you gave earlier;",
      "complain to your local data protection authority.",
    ],
    "To use any of these rights, contact us. We may need to confirm your identity first. We won't treat you unfairly for making a request.",
  ] },
  { id: "children", title: "Children", body: [
    "Mauliv is for people aged 18 and over. We don't knowingly collect information from children. If you believe a child has given us information, tell us and we'll delete it.",
  ] },
  { id: "updates", title: "Changes to this policy", body: [
    "We'll update this page when our practices change and revise the date at the top. If a change is important, we'll tell you on the site or by email before it takes effect.",
  ] },
];
