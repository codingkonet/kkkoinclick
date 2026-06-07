'use strict';

/* ---------------------------------------------------------------------------
 * KoinCLICK i18n — lightweight, dependency-free.
 * Usage:
 *   - Static text: <span data-i18n="nav.dashboard">Dashboard</span>
 *   - Placeholder: <input data-i18n-ph="ph.email" />
 *   - In JS:       window.i18n.t('toast.added')
 *   - Switcher:    <select class="lang-select"></select> (auto-populated)
 * Apply re-runs translation and dispatches an 'i18n' event so dynamic
 * views can re-render in the new language.
 * ------------------------------------------------------------------------- */

(function () {
  const LANGS = [
    { code: 'en', name: 'English', dir: 'ltr' },
    { code: 'fr', name: 'Français', dir: 'ltr' },
    { code: 'es', name: 'Español', dir: 'ltr' },
    { code: 'ar', name: 'العربية', dir: 'rtl' },
  ];

  const T = {
    en: {
      'tagline': 'Budget Manager',
      'nav.dashboard': 'Dashboard', 'nav.transactions': 'Transactions', 'nav.budgets': 'Budgets',
      'nav.categories': 'Categories', 'nav.settings': 'Settings',
      'label.month': 'Month', 'action.logout': 'Log out', 'action.addTransaction': '+ Add transaction',
      'stat.balance': 'Balance (all time)', 'stat.income': 'Income', 'stat.expenses': 'Expenses', 'stat.net': 'Net this month',
      'card.spending': 'Spending by category', 'card.trend': 'Income vs Expense (6 months)', 'card.recent': 'Recent transactions',
      'action.viewAll': 'View all →',
      'card.allTransactions': 'All transactions',
      'filter.allTypes': 'All types', 'filter.income': 'Income', 'filter.expense': 'Expense', 'filter.allCategories': 'All categories',
      'card.monthlyBudgets': 'Monthly budgets', 'action.saveBudgets': 'Save budgets',
      'budgets.hint': 'Set a monthly spending limit per expense category. Progress reflects the selected month.',
      'card.addCategory': 'Add category', 'label.name': 'Name', 'label.type': 'Type',
      'opt.expense': 'Expense', 'opt.income': 'Income', 'label.icon': 'Icon', 'label.color': 'Color',
      'action.addCategory': 'Add category', 'card.yourCategories': 'Your categories',
      'card.settings': 'Settings', 'label.budgetName': 'Budget name', 'label.currencyCode': 'Currency code',
      'label.symbol': 'Symbol', 'action.saveSettings': 'Save settings', 'card.data': 'Data',
      'settings.dataHint': 'Download a JSON backup of all your data.', 'action.export': '⬇ Export backup', 'label.language': 'Language',
      'modal.add': 'Add transaction', 'modal.edit': 'Edit transaction', 'label.amount': 'Amount',
      'label.category': 'Category', 'label.date': 'Date', 'label.note': 'Note',
      'ph.optional': 'Optional', 'action.cancel': 'Cancel', 'action.save': 'Save',
      'empty.noTxns': 'No transactions yet. Click “Add transaction” to start.',
      'empty.noMatch': 'No transactions match for this month.',
      'empty.addExpenseFirst': 'Add expense categories first.',
      'toast.added': 'Transaction added', 'toast.updated': 'Transaction updated', 'toast.deleted': 'Transaction deleted',
      'toast.catAdded': 'Category added', 'toast.catDeleted': 'Category deleted',
      'toast.budgetsSaved': 'Budgets saved', 'toast.settingsSaved': 'Settings saved',
      'confirm.delTxn': 'Delete this transaction?', 'confirm.delCat': 'Delete this category?',
      'account.signedIn': 'Signed in',
      'ph.catName': 'e.g. Subscriptions', 'ph.budgetName': 'My Budget',
      'ph.email': 'you@example.com', 'ph.passwordMin': 'At least 6 characters', 'ph.passwordRepeat': 'Repeat password',
      // landing
      'lp.features': 'Features', 'lp.how': 'How it works', 'lp.login': 'Log in', 'lp.getStarted': 'Get started',
      'lp.badge': 'Personal finance, simplified',
      'lp.hero.a': 'Take control of ', 'lp.hero.b': 'every koin', 'lp.hero.c': ' you spend.',
      'lp.heroSub': 'KoinCLICK helps you track income and expenses, set monthly budgets per category, and instantly see where your money goes — all in one clean dashboard.',
      'lp.ctaCreate': 'Create free account', 'lp.ctaHave': 'I already have one',
      'lp.fineprint': 'No credit card. Your data stays yours.',
      'lp.featuresTitle': 'Everything you need to budget well',
      'f1.t': 'Clear dashboard', 'f1.d': 'Balance, income, expenses and net at a glance, with charts that update live.',
      'f2.t': 'Smart budgets', 'f2.d': 'Set monthly limits per category and watch progress bars turn amber, then red.',
      'f3.t': 'Fast tracking', 'f3.d': 'Log income and expenses in seconds, filter by month, type, or category.',
      'f4.t': 'Custom categories', 'f4.d': 'Build categories your way with your own icons and colors.',
      'f5.t': 'Secure sign-in', 'f5.d': 'Accounts powered by Supabase auth — your budget is private to you.',
      'f6.t': 'Own your data', 'f6.d': 'Export a full JSON backup whenever you like. No lock-in.',
      'lp.howTitle': 'Up and running in 3 steps',
      's1.t': 'Create an account', 's1.d': 'Sign up with your email in under a minute.',
      's2.t': 'Add transactions', 's2.d': 'Record what comes in and what goes out.',
      's3.t': 'Hit your goals', 's3.d': 'Set budgets and watch your savings grow.',
      'lp.startFree': 'Start budgeting free', 'lp.rights': 'KoinCLICK. Built with care.',
      // auth
      'login.welcome': 'Welcome back', 'login.sub': 'Log in to your budget',
      'label.email': 'Email', 'label.password': 'Password', 'login.btn': 'Log in',
      'login.new': 'New here?', 'login.create': 'Create an account', 'auth.back': '← Back to home',
      'signup.title': 'Create your account', 'signup.sub': 'Start budgeting in under a minute',
      'label.confirmPassword': 'Confirm password', 'signup.btn': 'Create account',
      'signup.have': 'Already have an account?', 'signup.login': 'Log in',
      'auth.notConfigured': 'Supabase is not configured yet. Add your keys to supabase.config.json and restart the server.',
      'auth.passMismatch': 'Passwords do not match.',
      'auth.created': 'Account created! Check your email to confirm, then log in.',
      'auth.creating': 'Creating…', 'auth.loggingIn': 'Logging in…', 'auth.createdShort': 'Account created',
    },

    fr: {
      'tagline': 'Gestionnaire de budget',
      'nav.dashboard': 'Tableau de bord', 'nav.transactions': 'Transactions', 'nav.budgets': 'Budgets',
      'nav.categories': 'Catégories', 'nav.settings': 'Paramètres',
      'label.month': 'Mois', 'action.logout': 'Déconnexion', 'action.addTransaction': '+ Ajouter une transaction',
      'stat.balance': 'Solde (total)', 'stat.income': 'Revenus', 'stat.expenses': 'Dépenses', 'stat.net': 'Net ce mois',
      'card.spending': 'Dépenses par catégorie', 'card.trend': 'Revenus vs Dépenses (6 mois)', 'card.recent': 'Transactions récentes',
      'action.viewAll': 'Voir tout →',
      'card.allTransactions': 'Toutes les transactions',
      'filter.allTypes': 'Tous les types', 'filter.income': 'Revenu', 'filter.expense': 'Dépense', 'filter.allCategories': 'Toutes les catégories',
      'card.monthlyBudgets': 'Budgets mensuels', 'action.saveBudgets': 'Enregistrer les budgets',
      'budgets.hint': 'Définissez une limite mensuelle par catégorie de dépense. La progression reflète le mois sélectionné.',
      'card.addCategory': 'Ajouter une catégorie', 'label.name': 'Nom', 'label.type': 'Type',
      'opt.expense': 'Dépense', 'opt.income': 'Revenu', 'label.icon': 'Icône', 'label.color': 'Couleur',
      'action.addCategory': 'Ajouter la catégorie', 'card.yourCategories': 'Vos catégories',
      'card.settings': 'Paramètres', 'label.budgetName': 'Nom du budget', 'label.currencyCode': 'Code devise',
      'label.symbol': 'Symbole', 'action.saveSettings': 'Enregistrer', 'card.data': 'Données',
      'settings.dataHint': 'Téléchargez une sauvegarde JSON de toutes vos données.', 'action.export': '⬇ Exporter la sauvegarde', 'label.language': 'Langue',
      'modal.add': 'Ajouter une transaction', 'modal.edit': 'Modifier la transaction', 'label.amount': 'Montant',
      'label.category': 'Catégorie', 'label.date': 'Date', 'label.note': 'Note',
      'ph.optional': 'Facultatif', 'action.cancel': 'Annuler', 'action.save': 'Enregistrer',
      'empty.noTxns': 'Aucune transaction. Cliquez sur « Ajouter une transaction » pour commencer.',
      'empty.noMatch': 'Aucune transaction pour ce mois.',
      'empty.addExpenseFirst': 'Ajoutez d’abord des catégories de dépense.',
      'toast.added': 'Transaction ajoutée', 'toast.updated': 'Transaction mise à jour', 'toast.deleted': 'Transaction supprimée',
      'toast.catAdded': 'Catégorie ajoutée', 'toast.catDeleted': 'Catégorie supprimée',
      'toast.budgetsSaved': 'Budgets enregistrés', 'toast.settingsSaved': 'Paramètres enregistrés',
      'confirm.delTxn': 'Supprimer cette transaction ?', 'confirm.delCat': 'Supprimer cette catégorie ?',
      'account.signedIn': 'Connecté',
      'ph.catName': 'ex. Abonnements', 'ph.budgetName': 'Mon budget',
      'ph.email': 'vous@exemple.com', 'ph.passwordMin': 'Au moins 6 caractères', 'ph.passwordRepeat': 'Répétez le mot de passe',
      'lp.features': 'Fonctionnalités', 'lp.how': 'Comment ça marche', 'lp.login': 'Connexion', 'lp.getStarted': 'Commencer',
      'lp.badge': 'La finance personnelle, simplifiée',
      'lp.hero.a': 'Prenez le contrôle de ', 'lp.hero.b': 'chaque pièce', 'lp.hero.c': ' que vous dépensez.',
      'lp.heroSub': 'KoinCLICK vous aide à suivre vos revenus et dépenses, à définir des budgets mensuels par catégorie et à voir instantanément où va votre argent — le tout dans un tableau de bord épuré.',
      'lp.ctaCreate': 'Créer un compte gratuit', 'lp.ctaHave': 'J’ai déjà un compte',
      'lp.fineprint': 'Sans carte bancaire. Vos données restent les vôtres.',
      'lp.featuresTitle': 'Tout ce qu’il faut pour bien budgéter',
      'f1.t': 'Tableau de bord clair', 'f1.d': 'Solde, revenus, dépenses et net en un coup d’œil, avec des graphiques en temps réel.',
      'f2.t': 'Budgets intelligents', 'f2.d': 'Définissez des limites mensuelles par catégorie et regardez les barres passer à l’orange puis au rouge.',
      'f3.t': 'Suivi rapide', 'f3.d': 'Enregistrez revenus et dépenses en quelques secondes, filtrez par mois, type ou catégorie.',
      'f4.t': 'Catégories personnalisées', 'f4.d': 'Créez vos catégories avec vos propres icônes et couleurs.',
      'f5.t': 'Connexion sécurisée', 'f5.d': 'Comptes propulsés par Supabase — votre budget reste privé.',
      'f6.t': 'Vos données vous appartiennent', 'f6.d': 'Exportez une sauvegarde JSON quand vous voulez. Aucune dépendance.',
      'lp.howTitle': 'Prêt en 3 étapes',
      's1.t': 'Créez un compte', 's1.d': 'Inscrivez-vous avec votre e-mail en moins d’une minute.',
      's2.t': 'Ajoutez des transactions', 's2.d': 'Enregistrez ce qui entre et ce qui sort.',
      's3.t': 'Atteignez vos objectifs', 's3.d': 'Définissez des budgets et regardez votre épargne grandir.',
      'lp.startFree': 'Commencer gratuitement', 'lp.rights': 'KoinCLICK. Fait avec soin.',
      'login.welcome': 'Bon retour', 'login.sub': 'Connectez-vous à votre budget',
      'label.email': 'E-mail', 'label.password': 'Mot de passe', 'login.btn': 'Se connecter',
      'login.new': 'Nouveau ici ?', 'login.create': 'Créer un compte', 'auth.back': '← Retour à l’accueil',
      'signup.title': 'Créez votre compte', 'signup.sub': 'Commencez à budgéter en moins d’une minute',
      'label.confirmPassword': 'Confirmer le mot de passe', 'signup.btn': 'Créer le compte',
      'signup.have': 'Vous avez déjà un compte ?', 'signup.login': 'Se connecter',
      'auth.notConfigured': 'Supabase n’est pas encore configuré. Ajoutez vos clés dans supabase.config.json et redémarrez le serveur.',
      'auth.passMismatch': 'Les mots de passe ne correspondent pas.',
      'auth.created': 'Compte créé ! Vérifiez votre e-mail pour confirmer, puis connectez-vous.',
      'auth.creating': 'Création…', 'auth.loggingIn': 'Connexion…', 'auth.createdShort': 'Compte créé',
    },

    es: {
      'tagline': 'Gestor de presupuesto',
      'nav.dashboard': 'Panel', 'nav.transactions': 'Transacciones', 'nav.budgets': 'Presupuestos',
      'nav.categories': 'Categorías', 'nav.settings': 'Ajustes',
      'label.month': 'Mes', 'action.logout': 'Cerrar sesión', 'action.addTransaction': '+ Añadir transacción',
      'stat.balance': 'Saldo (total)', 'stat.income': 'Ingresos', 'stat.expenses': 'Gastos', 'stat.net': 'Neto este mes',
      'card.spending': 'Gastos por categoría', 'card.trend': 'Ingresos vs Gastos (6 meses)', 'card.recent': 'Transacciones recientes',
      'action.viewAll': 'Ver todo →',
      'card.allTransactions': 'Todas las transacciones',
      'filter.allTypes': 'Todos los tipos', 'filter.income': 'Ingreso', 'filter.expense': 'Gasto', 'filter.allCategories': 'Todas las categorías',
      'card.monthlyBudgets': 'Presupuestos mensuales', 'action.saveBudgets': 'Guardar presupuestos',
      'budgets.hint': 'Establece un límite de gasto mensual por categoría. El progreso refleja el mes seleccionado.',
      'card.addCategory': 'Añadir categoría', 'label.name': 'Nombre', 'label.type': 'Tipo',
      'opt.expense': 'Gasto', 'opt.income': 'Ingreso', 'label.icon': 'Icono', 'label.color': 'Color',
      'action.addCategory': 'Añadir categoría', 'card.yourCategories': 'Tus categorías',
      'card.settings': 'Ajustes', 'label.budgetName': 'Nombre del presupuesto', 'label.currencyCode': 'Código de moneda',
      'label.symbol': 'Símbolo', 'action.saveSettings': 'Guardar', 'card.data': 'Datos',
      'settings.dataHint': 'Descarga una copia JSON de todos tus datos.', 'action.export': '⬇ Exportar copia', 'label.language': 'Idioma',
      'modal.add': 'Añadir transacción', 'modal.edit': 'Editar transacción', 'label.amount': 'Importe',
      'label.category': 'Categoría', 'label.date': 'Fecha', 'label.note': 'Nota',
      'ph.optional': 'Opcional', 'action.cancel': 'Cancelar', 'action.save': 'Guardar',
      'empty.noTxns': 'Aún no hay transacciones. Pulsa «Añadir transacción» para empezar.',
      'empty.noMatch': 'No hay transacciones para este mes.',
      'empty.addExpenseFirst': 'Añade primero categorías de gasto.',
      'toast.added': 'Transacción añadida', 'toast.updated': 'Transacción actualizada', 'toast.deleted': 'Transacción eliminada',
      'toast.catAdded': 'Categoría añadida', 'toast.catDeleted': 'Categoría eliminada',
      'toast.budgetsSaved': 'Presupuestos guardados', 'toast.settingsSaved': 'Ajustes guardados',
      'confirm.delTxn': '¿Eliminar esta transacción?', 'confirm.delCat': '¿Eliminar esta categoría?',
      'account.signedIn': 'Conectado',
      'ph.catName': 'p. ej. Suscripciones', 'ph.budgetName': 'Mi presupuesto',
      'ph.email': 'tu@ejemplo.com', 'ph.passwordMin': 'Al menos 6 caracteres', 'ph.passwordRepeat': 'Repite la contraseña',
      'lp.features': 'Funciones', 'lp.how': 'Cómo funciona', 'lp.login': 'Iniciar sesión', 'lp.getStarted': 'Empezar',
      'lp.badge': 'Las finanzas personales, simplificadas',
      'lp.hero.a': 'Toma el control de ', 'lp.hero.b': 'cada moneda', 'lp.hero.c': ' que gastas.',
      'lp.heroSub': 'KoinCLICK te ayuda a controlar ingresos y gastos, fijar presupuestos mensuales por categoría y ver al instante a dónde va tu dinero, todo en un panel limpio.',
      'lp.ctaCreate': 'Crear cuenta gratis', 'lp.ctaHave': 'Ya tengo una',
      'lp.fineprint': 'Sin tarjeta. Tus datos son tuyos.',
      'lp.featuresTitle': 'Todo lo que necesitas para presupuestar bien',
      'f1.t': 'Panel claro', 'f1.d': 'Saldo, ingresos, gastos y neto de un vistazo, con gráficos en vivo.',
      'f2.t': 'Presupuestos inteligentes', 'f2.d': 'Fija límites mensuales por categoría y mira las barras volverse ámbar y luego rojas.',
      'f3.t': 'Registro rápido', 'f3.d': 'Registra ingresos y gastos en segundos, filtra por mes, tipo o categoría.',
      'f4.t': 'Categorías personalizadas', 'f4.d': 'Crea categorías a tu manera con tus iconos y colores.',
      'f5.t': 'Acceso seguro', 'f5.d': 'Cuentas con Supabase: tu presupuesto es privado.',
      'f6.t': 'Tus datos son tuyos', 'f6.d': 'Exporta una copia JSON cuando quieras. Sin ataduras.',
      'lp.howTitle': 'Listo en 3 pasos',
      's1.t': 'Crea una cuenta', 's1.d': 'Regístrate con tu correo en menos de un minuto.',
      's2.t': 'Añade transacciones', 's2.d': 'Registra lo que entra y lo que sale.',
      's3.t': 'Logra tus metas', 's3.d': 'Fija presupuestos y ve crecer tus ahorros.',
      'lp.startFree': 'Empieza gratis', 'lp.rights': 'KoinCLICK. Hecho con cuidado.',
      'login.welcome': 'Bienvenido de nuevo', 'login.sub': 'Inicia sesión en tu presupuesto',
      'label.email': 'Correo', 'label.password': 'Contraseña', 'login.btn': 'Iniciar sesión',
      'login.new': '¿Nuevo aquí?', 'login.create': 'Crear una cuenta', 'auth.back': '← Volver al inicio',
      'signup.title': 'Crea tu cuenta', 'signup.sub': 'Empieza a presupuestar en menos de un minuto',
      'label.confirmPassword': 'Confirmar contraseña', 'signup.btn': 'Crear cuenta',
      'signup.have': '¿Ya tienes una cuenta?', 'signup.login': 'Iniciar sesión',
      'auth.notConfigured': 'Supabase aún no está configurado. Añade tus claves en supabase.config.json y reinicia el servidor.',
      'auth.passMismatch': 'Las contraseñas no coinciden.',
      'auth.created': '¡Cuenta creada! Revisa tu correo para confirmar y luego inicia sesión.',
      'auth.creating': 'Creando…', 'auth.loggingIn': 'Iniciando…', 'auth.createdShort': 'Cuenta creada',
    },

    ar: {
      'tagline': 'مدير الميزانية',
      'nav.dashboard': 'لوحة التحكم', 'nav.transactions': 'المعاملات', 'nav.budgets': 'الميزانيات',
      'nav.categories': 'الفئات', 'nav.settings': 'الإعدادات',
      'label.month': 'الشهر', 'action.logout': 'تسجيل الخروج', 'action.addTransaction': '+ إضافة معاملة',
      'stat.balance': 'الرصيد (الإجمالي)', 'stat.income': 'الدخل', 'stat.expenses': 'المصروفات', 'stat.net': 'الصافي هذا الشهر',
      'card.spending': 'الإنفاق حسب الفئة', 'card.trend': 'الدخل مقابل المصروفات (6 أشهر)', 'card.recent': 'أحدث المعاملات',
      'action.viewAll': '← عرض الكل',
      'card.allTransactions': 'كل المعاملات',
      'filter.allTypes': 'كل الأنواع', 'filter.income': 'دخل', 'filter.expense': 'مصروف', 'filter.allCategories': 'كل الفئات',
      'card.monthlyBudgets': 'الميزانيات الشهرية', 'action.saveBudgets': 'حفظ الميزانيات',
      'budgets.hint': 'حدّد حدًا شهريًا للإنفاق لكل فئة مصروفات. يعكس التقدم الشهر المحدد.',
      'card.addCategory': 'إضافة فئة', 'label.name': 'الاسم', 'label.type': 'النوع',
      'opt.expense': 'مصروف', 'opt.income': 'دخل', 'label.icon': 'أيقونة', 'label.color': 'اللون',
      'action.addCategory': 'إضافة الفئة', 'card.yourCategories': 'فئاتك',
      'card.settings': 'الإعدادات', 'label.budgetName': 'اسم الميزانية', 'label.currencyCode': 'رمز العملة',
      'label.symbol': 'الرمز', 'action.saveSettings': 'حفظ', 'card.data': 'البيانات',
      'settings.dataHint': 'نزّل نسخة احتياطية JSON من جميع بياناتك.', 'action.export': '⬇ تصدير نسخة احتياطية', 'label.language': 'اللغة',
      'modal.add': 'إضافة معاملة', 'modal.edit': 'تعديل المعاملة', 'label.amount': 'المبلغ',
      'label.category': 'الفئة', 'label.date': 'التاريخ', 'label.note': 'ملاحظة',
      'ph.optional': 'اختياري', 'action.cancel': 'إلغاء', 'action.save': 'حفظ',
      'empty.noTxns': 'لا توجد معاملات بعد. اضغط «إضافة معاملة» للبدء.',
      'empty.noMatch': 'لا توجد معاملات لهذا الشهر.',
      'empty.addExpenseFirst': 'أضف فئات مصروفات أولاً.',
      'toast.added': 'تمت إضافة المعاملة', 'toast.updated': 'تم تحديث المعاملة', 'toast.deleted': 'تم حذف المعاملة',
      'toast.catAdded': 'تمت إضافة الفئة', 'toast.catDeleted': 'تم حذف الفئة',
      'toast.budgetsSaved': 'تم حفظ الميزانيات', 'toast.settingsSaved': 'تم حفظ الإعدادات',
      'confirm.delTxn': 'حذف هذه المعاملة؟', 'confirm.delCat': 'حذف هذه الفئة؟',
      'account.signedIn': 'متصل',
      'ph.catName': 'مثال: الاشتراكات', 'ph.budgetName': 'ميزانيتي',
      'ph.email': 'you@example.com', 'ph.passwordMin': '6 أحرف على الأقل', 'ph.passwordRepeat': 'أعد كلمة المرور',
      'lp.features': 'المميزات', 'lp.how': 'كيف يعمل', 'lp.login': 'تسجيل الدخول', 'lp.getStarted': 'ابدأ الآن',
      'lp.badge': 'التمويل الشخصي ببساطة',
      'lp.hero.a': 'تحكّم في ', 'lp.hero.b': 'كل قطعة نقدية', 'lp.hero.c': ' تنفقها.',
      'lp.heroSub': 'يساعدك KoinCLICK على تتبّع الدخل والمصروفات، وتحديد ميزانيات شهرية لكل فئة، ورؤية أين تذهب أموالك فورًا — كل ذلك في لوحة تحكم أنيقة.',
      'lp.ctaCreate': 'إنشاء حساب مجاني', 'lp.ctaHave': 'لديّ حساب بالفعل',
      'lp.fineprint': 'بدون بطاقة ائتمان. بياناتك ملكك.',
      'lp.featuresTitle': 'كل ما تحتاجه لإدارة ميزانيتك بإتقان',
      'f1.t': 'لوحة تحكم واضحة', 'f1.d': 'الرصيد والدخل والمصروفات والصافي في لمحة، مع رسوم بيانية حية.',
      'f2.t': 'ميزانيات ذكية', 'f2.d': 'حدّد حدودًا شهرية لكل فئة وراقب الأشرطة تتحول إلى الكهرماني ثم الأحمر.',
      'f3.t': 'تتبّع سريع', 'f3.d': 'سجّل الدخل والمصروفات في ثوانٍ، وصفِّ حسب الشهر أو النوع أو الفئة.',
      'f4.t': 'فئات مخصّصة', 'f4.d': 'أنشئ فئاتك بأيقوناتك وألوانك الخاصة.',
      'f5.t': 'تسجيل دخول آمن', 'f5.d': 'حسابات مدعومة بـ Supabase — ميزانيتك خاصة بك.',
      'f6.t': 'بياناتك ملكك', 'f6.d': 'صدّر نسخة JSON متى شئت. دون قيود.',
      'lp.howTitle': 'جاهز في 3 خطوات',
      's1.t': 'أنشئ حسابًا', 's1.d': 'سجّل ببريدك في أقل من دقيقة.',
      's2.t': 'أضف المعاملات', 's2.d': 'سجّل ما يدخل وما يخرج.',
      's3.t': 'حقّق أهدافك', 's3.d': 'حدّد ميزانيات وراقب مدخراتك تنمو.',
      'lp.startFree': 'ابدأ مجانًا', 'lp.rights': 'KoinCLICK. صُنع بعناية.',
      'login.welcome': 'مرحبًا بعودتك', 'login.sub': 'سجّل الدخول إلى ميزانيتك',
      'label.email': 'البريد الإلكتروني', 'label.password': 'كلمة المرور', 'login.btn': 'تسجيل الدخول',
      'login.new': 'جديد هنا؟', 'login.create': 'إنشاء حساب', 'auth.back': '→ العودة إلى الرئيسية',
      'signup.title': 'أنشئ حسابك', 'signup.sub': 'ابدأ إدارة ميزانيتك في أقل من دقيقة',
      'label.confirmPassword': 'تأكيد كلمة المرور', 'signup.btn': 'إنشاء حساب',
      'signup.have': 'لديك حساب بالفعل؟', 'signup.login': 'تسجيل الدخول',
      'auth.notConfigured': 'لم يتم إعداد Supabase بعد. أضف مفاتيحك في supabase.config.json وأعد تشغيل الخادم.',
      'auth.passMismatch': 'كلمتا المرور غير متطابقتين.',
      'auth.created': 'تم إنشاء الحساب! تحقّق من بريدك للتأكيد ثم سجّل الدخول.',
      'auth.creating': 'جارٍ الإنشاء…', 'auth.loggingIn': 'جارٍ الدخول…', 'auth.createdShort': 'تم إنشاء الحساب',
    },
  };

  const STORAGE_KEY = 'koin_lang';

  function supported(code) { return LANGS.some((l) => l.code === code); }

  function getLang() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && supported(saved)) return saved;
    const nav = (navigator.language || 'en').slice(0, 2).toLowerCase();
    return supported(nav) ? nav : 'en';
  }

  function t(key, lang) {
    const l = lang || getLang();
    return (T[l] && T[l][key]) || T.en[key] || key;
  }

  function populateSelectors() {
    document.querySelectorAll('.lang-select').forEach((sel) => {
      if (sel.dataset.ready) return;
      sel.innerHTML = LANGS.map((l) => `<option value="${l.code}">${l.name}</option>`).join('');
      sel.dataset.ready = '1';
      sel.addEventListener('change', () => apply(sel.value));
    });
  }

  function apply(lang) {
    const l = supported(lang) ? lang : 'en';
    localStorage.setItem(STORAGE_KEY, l);
    const meta = LANGS.find((x) => x.code === l);
    document.documentElement.lang = l;
    document.documentElement.dir = meta.dir;

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const v = t(el.getAttribute('data-i18n'), l);
      if (v != null) el.textContent = v;
    });
    document.querySelectorAll('[data-i18n-ph]').forEach((el) => {
      const v = t(el.getAttribute('data-i18n-ph'), l);
      if (v != null) el.setAttribute('placeholder', v);
    });
    document.querySelectorAll('.lang-select').forEach((sel) => { sel.value = l; });

    document.dispatchEvent(new CustomEvent('i18n', { detail: { lang: l } }));
  }

  window.i18n = { t, apply, getLang, LANGS };

  function boot() { populateSelectors(); apply(getLang()); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
