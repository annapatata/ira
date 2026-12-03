// All user-facing text lives here. Components must never hard-code Greek strings.

export const el = {
  app: {
    name: 'Ηρακλής Αγίου Δημητρίου',
    headerTitle: 'Ηρακλής Αγίου Δημητρίου',
    logoAlt: 'Έμβλημα Ηρακλή Αγίου Δημητρίου',
    loading: 'Φόρτωση…',
    signOut: 'Αποσύνδεση',
    genericError: 'Κάτι πήγε στραβά. Δοκίμασε ξανά.',
    profileMissing: 'Ο λογαριασμός σου δεν είναι πλήρως ρυθμισμένος. Επικοινώνησε με τον προπονητή.',
    cancel: 'Άκυρο',
    close: 'Κλείσιμο',
    save: 'Αποθήκευση',
  },

  login: {
    title: 'Σύνδεση',
    subtitle: 'Καλώς ήρθες! Συνδέσου για να συνεχίσεις.',
    username: 'Όνομα χρήστη',
    usernamePlaceholder: 'π.χ. nikos.p',
    password: 'Κωδικός',
    submit: 'Σύνδεση',
    submitting: 'Σύνδεση…',
    showPassword: 'Εμφάνιση κωδικού',
    hidePassword: 'Απόκρυψη κωδικού',
    help: 'Δεν έχεις λογαριασμό ή ξέχασες τον κωδικό; Ζήτα βοήθεια από τον προπονητή.',
    errors: {
      usernameRequired: 'Γράψε το όνομα χρήστη σου.',
      passwordRequired: 'Γράψε τον κωδικό σου.',
      invalidCredentials: 'Λάθος όνομα χρήστη ή κωδικός.',
      inactive: 'Ο λογαριασμός σου είναι ανενεργός. Επικοινώνησε με τον προπονητή.',
      tooManyAttempts: 'Πολλές προσπάθειες. Περίμενε λίγο και δοκίμασε ξανά.',
    },
  },

  changePassword: {
    title: 'Νέος κωδικός',
    intro: 'Για την ασφάλειά σου, διάλεξε έναν δικό σου κωδικό πριν συνεχίσεις.',
    newPassword: 'Νέος κωδικός',
    confirmPassword: 'Επανάληψη νέου κωδικού',
    hint: 'Τουλάχιστον 8 χαρακτήρες.',
    submit: 'Αποθήκευση κωδικού',
    submitting: 'Αποθήκευση…',
    errors: {
      tooShort: 'Ο κωδικός χρειάζεται τουλάχιστον 8 χαρακτήρες.',
      mismatch: 'Οι δύο κωδικοί δεν ταιριάζουν.',
      samePassword: 'Ο νέος κωδικός πρέπει να είναι διαφορετικός από τον προσωρινό.',
      weakPassword: 'Ο κωδικός είναι πολύ αδύναμος. Διάλεξε κάτι πιο δύσκολο.',
    },
  },

  onboarding: {
    title: 'Ολοκλήρωση εγγραφής',
    comingSoon: 'Εδώ θα συμπληρώνεις τα στοιχεία σου (θέση, ύψος, φωτογραφία κ.ά.). Έρχεται σύντομα.',
  },

  accounts: {
    title: 'Λογαριασμοί',
    newPlayer: '+ Νέος παίκτης',
    empty: 'Δεν υπάρχουν ακόμα παίκτες. Πάτα «+ Νέος παίκτης» για να φτιάξεις τον πρώτο.',
    loadError: 'Δεν φορτώθηκαν οι λογαριασμοί.',
    status: {
      active: 'Ενεργός',
      pending: 'Εκκρεμεί πρώτη σύνδεση',
      inactive: 'Ανενεργός',
    },
    actions: {
      resetPassword: 'Νέος κωδικός',
      deactivate: 'Απενεργοποίηση',
      activate: 'Ενεργοποίηση',
      delete: 'Διαγραφή',
    },
    create: {
      title: 'Νέος παίκτης',
      fullName: 'Ονοματεπώνυμο',
      fullNamePlaceholder: 'π.χ. Νίκος Παπαδόπουλος',
      username: 'Όνομα χρήστη',
      usernamePlaceholder: 'π.χ. nikos.p',
      usernameHint: 'Λατινικά πεζά, αριθμοί και . _ - (3–32 χαρακτήρες).',
      submit: 'Δημιουργία',
      submitting: 'Δημιουργία…',
    },
    credentials: {
      title: 'Ο λογαριασμός είναι έτοιμος',
      resetTitle: 'Νέος προσωρινός κωδικός',
      intro: 'Δώσε αυτά τα στοιχεία στον παίκτη. Στην πρώτη σύνδεση θα αλλάξει τον κωδικό.',
      warning: 'Ο κωδικός δεν θα ξαναεμφανιστεί.',
      username: 'Όνομα χρήστη',
      password: 'Προσωρινός κωδικός',
      copy: 'Αντιγραφή',
      copied: 'Αντιγράφηκε!',
      copyText: (username: string, password: string) =>
        `Όνομα χρήστη: ${username}\nΚωδικός: ${password}`,
      done: 'Έγινε',
    },
    confirm: {
      resetTitle: 'Νέος κωδικός;',
      resetBody: (name: string) =>
        `Ο παίκτης «${name}» θα πάρει νέο προσωρινό κωδικό και ο παλιός δεν θα δουλεύει πια.`,
      resetConfirm: 'Δημιουργία κωδικού',
      deactivateTitle: 'Απενεργοποίηση;',
      deactivateBody: (name: string) =>
        `Ο παίκτης «${name}» δεν θα μπορεί να συνδεθεί. Τα στοιχεία και το ιστορικό του μένουν.`,
      deactivateConfirm: 'Απενεργοποίηση',
      activateTitle: 'Ενεργοποίηση;',
      activateBody: (name: string) => `Ο παίκτης «${name}» θα μπορεί ξανά να συνδεθεί.`,
      activateConfirm: 'Ενεργοποίηση',
      deleteTitle: 'Οριστική διαγραφή;',
      deleteBody: (name: string) =>
        `Θα διαγραφούν οριστικά ο λογαριασμός, τα στοιχεία, οι τραυματισμοί, το πρόγραμμα και η φωτογραφία του «${name}». Δεν γίνεται αναίρεση.`,
      deleteTypeToConfirm: (username: string) => `Γράψε «${username}» για επιβεβαίωση:`,
      deleteConfirm: 'Οριστική διαγραφή',
    },
    validation: {
      fullNameRequired: 'Γράψε το ονοματεπώνυμο.',
      fullNameTooLong: 'Το ονοματεπώνυμο είναι πολύ μεγάλο.',
      usernameFormat: 'Μόνο λατινικά πεζά, αριθμοί και . _ - (3–32 χαρακτήρες).',
    },
    errors: {
      unauthorized: 'Η σύνδεσή σου έληξε. Συνδέσου ξανά.',
      forbidden: 'Δεν έχεις δικαίωμα για αυτή την ενέργεια.',
      invalid_input: 'Έλεγξε τα στοιχεία και δοκίμασε ξανά.',
      username_taken: 'Το όνομα χρήστη χρησιμοποιείται ήδη.',
      not_found: 'Ο παίκτης δεν βρέθηκε.',
      not_a_player: 'Αυτός ο λογαριασμός δεν είναι παίκτη.',
      server_error: 'Κάτι πήγε στραβά. Δοκίμασε ξανά.',
    },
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
    back: 'Επιστροφή',
  },

  positions: {
    setter: 'Πασαδόρος',
    outside: 'Ακραίος',
    opposite: 'Διαγώνιος',
    middle: 'Κεντρικός',
    libero: 'Λίμπερο',
  },
} as const
