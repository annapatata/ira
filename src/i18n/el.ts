// All user-facing text lives here. Components must never hard-code Greek strings.

export const el = {
  app: {
    name: 'Ηρακλής Αγίου Δημητρίου',
    headerTitle: 'Ηρακλής Αγίου Δημητρίου',
    logoAlt: 'Έμβλημα Ηρακλή Αγίου Δημητρίου',
    loading: 'Φόρτωση…',
  },

  login: {
    title: 'Σύνδεση',
    subtitle: 'Καλώς ήρθες! Συνδέσου για να συνεχίσεις.',
    username: 'Όνομα χρήστη',
    usernamePlaceholder: 'π.χ. nikos.p',
    password: 'Κωδικός',
    submit: 'Σύνδεση',
    showPassword: 'Εμφάνιση κωδικού',
    hidePassword: 'Απόκρυψη κωδικού',
    help: 'Δεν έχεις λογαριασμό; Ζήτα τον από τον προπονητή.',
    notReady: 'Η σύνδεση θα είναι διαθέσιμη σύντομα.',
  },

  nav: {
    home: 'Αρχική',
    players: 'Παίκτες',
    practices: 'Προπονήσεις',
    exercises: 'Ασκήσεις',
    announcements: 'Ανακοινώσεις',
    accounts: 'Λογαριασμοί',
    gym: 'Γυμναστήριο',
    profile: 'Προφίλ',
    mainMenu: 'Κύριο μενού',
  },

  placeholder: {
    comingSoon: 'Έρχεται σε επόμενη φάση.',
  },

  notFound: {
    title: 'Η σελίδα δεν βρέθηκε',
    back: 'Επιστροφή στη σύνδεση',
  },

  positions: {
    setter: 'Πασαδόρος',
    outside: 'Ακραίος',
    opposite: 'Διαγώνιος',
    middle: 'Κεντρικός',
    libero: 'Λίμπερο',
  },
} as const
