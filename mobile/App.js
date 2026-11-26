/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
  Switch,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import 'react-native-url-polyfill/auto';
import ProfileScreen from './Profil';
import Wallet from './Wallet';

const SUPABASE_URL = 'https://tafwqxkasdlgwvfzskpu.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_e4DIYodCifN1HEdSFB27AQ_titedrRW';
const PAYMENT_FUNCTION = 'hyper-service';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

const C = {
  green: '#153D32',
  orange: '#F5A623',
  bg: '#F5F7F5',
  white: '#FFFFFF',
  gray: '#718078',
  border: '#D9E1DC',
  noticeBg: '#FFF0D5',
};

const WALLET_COLORS = {
  green: C.green,
  dark: C.green,
  muted: C.gray,
  bg: C.bg,
  card: C.white,
  border: C.border,
};

const fallbackImages = {
  'Riz au poulet': 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=600',
  'Poulet braisé': 'https://images.unsplash.com/photo-1532550907401-a500c9a57435?w=600',
  Sandwich: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=600',
  'Poisson braisé': 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=600',
};

const money = (n, locale = 'fr-FR') => Number(n || 0).toLocaleString(locale) + ' FCFA';

const normalizePhone = (raw) => {
  const d = String(raw || '').replace(/\D/g, '');
  if (/^2376\d{8}$/.test(d)) return d;
  if (/^6\d{8}$/.test(d)) return '237' + d;
  return null;
};

const UI_TEXT = {
  fr: {
    locale: 'fr-FR',
    langBadge: '🇬🇧 EN',
    statusLabels: {
      pending: 'Nouvelle',
      accepted: 'Acceptée',
      preparing: 'En préparation',
      ready: 'Prête',
      delivering: 'En livraison',
      completed: 'Terminée',
      cancelled: 'Annulée',
    },
    payLabels: {
      unpaid: 'En attente de paiement',
      pending: 'Paiement en cours',
      paid: 'Payée',
      failed: 'Paiement échoué',
      refunded: 'Remboursée',
    },
    stepAccept: 'Accepter la commande',
    stepPrepare: 'Commencer la préparation',
    stepReady: 'Marquer comme prête',
    stepPickupDone: 'Remise au client',
    stepDelivering: 'Partie en livraison',
    partnerShop: 'Boutique partenaire',
    otherCat: 'Autres',
    ownShopErr: 'Tu ne peux pas commander dans ta propre boutique.',
    payStartErr: "Le paiement n'a pas pu être lancé.",
    loginToOrder: 'Connecte-toi pour passer commande.',
    quoteNotReady: "Le total n'est pas encore prêt ou le minimum de commande n'est pas atteint.",
    enterDeliveryLoc: 'Indique le lieu de livraison.',
    enterValidPhone: 'Entre un numéro MTN ou Orange valide (ex : 677123456).',
    enterPhoneTop: 'Entre ton numéro Mobile Money en haut de la page, puis réessaie.',
    shopFieldsReq: 'Renseigne la localisation et le téléphone de la boutique.',
    errPrefix: 'Erreur : ',
    saved: 'Enregistré.',
    enter4Digits: 'Entre le code à 4 chiffres donné par le client.',
    codeLocked: "Trop d'essais incorrects : contacte FASTER TCHOP pour débloquer cette commande.",
    codeWrong: 'Code incorrect. Vérifie avec le client.',
    jobTaken: "Cette livraison vient d'être prise par un autre livreur.",
    multiShopNote: (n) => `Ta commande sera préparée par ${n} boutiques différentes.`,
    goodsTotal: 'Marchandises',
    loginToSeeFees: 'Connecte-toi pour voir les frais et le total exact.',
    serviceFee: 'Frais de service',
    deliveryFee: 'Livraison',
    grandTotal: 'TOTAL À PAYER',
    minCartErr: (m) => `Panier insuffisant. Minimum requis : ${m}, frais compris.`,
    calculatingTotal: 'Calcul du total...',
    authTitle: 'Connexion / Inscription',
    signIn: 'Se connecter',
    signUp: 'Créer un compte',
    fullNamePh: 'Nom complet',
    accountType: 'Type de compte',
    roleClient: 'Client',
    roleVendor: 'Vendeur',
    roleDeliverer: 'Livreur',
    shopNamePh: 'Nom de la boutique',
    shopPhonePh: 'Téléphone de la boutique',
    shopLocPh: 'Localisation de la boutique',
    delivererPendingHint:
      'Ton compte livreur devra être approuvé par FASTER TCHOP avant de pouvoir prendre des livraisons.',
    emailPh: 'Adresse e-mail',
    passwordPh: 'Mot de passe',
    loggingIn: 'Connexion...',
    creatingAccount: 'Création...',
    createMyAccount: 'Créer mon compte',
    fillRequired: 'Remplis tous les champs obligatoires.',
    pwMin6: 'Le mot de passe doit contenir au moins 6 caractères.',
    shopFieldsSignup: 'Renseigne le nom, le téléphone et la localisation de la boutique.',
    emailUsed: 'Cette adresse e-mail est déjà utilisée. Connecte-toi plutôt.',
    signupDelivererOk: 'Compte créé. Ton profil livreur doit être approuvé par FASTER TCHOP.',
    signupOk: 'Compte créé avec succès.',
    signupConfirmEmail:
      'Compte créé. Vérifie ta boîte e-mail pour confirmer ton adresse avant de te connecter.',
    logout: 'Se déconnecter',
    locationBanner: '📍 IUC - Douala, Cameroun',
    hello: 'Bonjour',
    studentDefault: 'étudiant',
    subtitle: "Qu'est-ce qu'on mange aujourd'hui ?",
    searchPh: 'Rechercher un plat ou une boisson...',
    ourCategories: 'Nos catégories',
    categories: [
      { key: 'all', label: 'Tout' },
      { key: 'rice', label: 'Riz' },
      { key: 'grills', label: 'Grillades' },
      { key: 'snacks', label: 'Snacks' },
      { key: 'drinks', label: 'Boissons' },
    ],
    availableDishes: '🔥 Plats disponibles',
    loadError: 'Erreur de chargement : ',
    addToCart: '+ Ajouter au panier',
    noVisibleDishes:
      'Aucun plat visible pour le moment. La boutique doit être approuvée pour apparaître publiquement.',
    myCart: '🛒 Mon panier',
    emptyCart: 'Ton panier est vide.',
    continueOrder: 'Continuer la commande',
    clearCart: '🗑 Vider le panier',
    backToDishes: '← Retour aux plats',
    checkoutTitle: 'Finaliser ma commande',
    howToReceive: 'Comment recevoir ton repas ?',
    pickup: 'Retrait',
    delivery: 'Livraison',
    deliveryLocPh: 'Lieu de livraison (ex : bâtiment B, salle 12)',
    notePh: 'Note pour la boutique (optionnel, ex : sans piment)',
    notePrefix: '📝 Note : ',
    deliveryCodeHint:
      'La livraison est faite par un livreur ou par la boutique. Après le paiement, tu recevras un code à 4 chiffres : donne-le seulement quand tu reçois ta commande.',
    momoPhoneLabel: 'Numéro Mobile Money à débiter',
    paymentMethodLabel: 'Mode de paiement',
    testNotice:
      'Tu recevras une demande de validation sur ton téléphone. MODE TEST : seuls 25 FCFA sont demandés, quel que soit le total.',
    sending: 'Envoi...',
    confirmOrder: 'Confirmer la commande',
    backToCart: '← Retour au panier',
    myOrdersTitle: '📦 Mes commandes',
    loginToSeeOrders: 'Connecte-toi pour voir tes commandes.',
    refresh: '↻ Actualiser',
    momoPendingLabel: 'Numéro Mobile Money (pour payer une commande en attente)',
    noOrdersYet: "Tu n'as pas encore de commande.",
    shopDefault: 'Boutique',
    pickupPrefix: '🥡 Retrait : ',
    locUnknown: 'localisation non renseignée',
    deliveryPrefix: '🛵 Livraison : ',
    dishDefault: 'Plat',
    groupedPay: 'paiement groupé : ',
    handoverCode: 'Code de remise : ',
    handoverHint: 'Donne ce code seulement quand tu as reçu ta commande.',
    retryPay: 'Payer / Réessayer le paiement',
    myShopDefault: 'Ma boutique',
    shopPendingApproval:
      "Ta boutique est en attente d'approbation. Tu verras tes commandes ici une fois qu'elle sera validée.",
    shopInfoTitle: 'Informations de la boutique',
    shopLocHint: 'Localisation (où le client vient retirer)',
    shopLocExample: 'Ex : Bloc A, rez-de-chaussée, près du portail',
    phoneLabel: 'Téléphone',
    iDeliverCampus: 'Je livre moi-même sur le campus',
    saving: 'Enregistrement...',
    save: 'Enregistrer',
    paidOrdersTitle: 'Commandes payées',
    noPaidOrders: 'Aucune commande payée pour le moment.',
    clientPrefix: '👤 Client : ',
    selfPickup: '🥡 Retrait sur place',
    youReceive: 'Tu reçois : ',
    waitingDeliverer:
      "⏳ En attente d'un livreur. Prépare la commande pour son arrivée.",
    delivererTookIt:
      '🛵 Un livreur a pris cette commande et la livre au client.',
    askClientCode:
      'Demande au client son code à 4 chiffres quand tu lui remets la commande.',
    clientCodePh: 'Code du client',
    confirmDelivery: 'Confirmer la livraison',
    delivererSpaceTitle: '🛵 Espace livreur',
    notDelivererAccount: "Ce compte n'est pas un compte livreur.",
    delivererPendingApproval:
      "Ton compte livreur est en attente d'approbation par FASTER TCHOP.",
    tabAvailable: (n) => `Disponibles (${n})`,
    tabActive: (n) => `En cours (${n})`,
    tabEarnings: 'Gains',
    noAvailableJobs: 'Aucune livraison disponible pour le moment.',
    deliverTo: '🛵 Livrer à : ',
    itemsCount: (n) => `🍽 ${n} article(s)`,
    youEarn: 'Tu gagnes : ',
    claimJob: 'Prendre cette livraison',
    noActiveJobs: 'Aucune livraison en cours.',
    inDeliveryTag: 'En livraison',
    step1Pickup: '1️⃣ Récupérer chez ',
    theShop: 'la boutique',
    step2Deliver: '2️⃣ Livrer à : ',
    askCodeOnDropoff: 'Demande au client son code à 4 chiffres à la remise.',
    totalEarnedLabel: 'Total gagné',
    completedDeliveriesCount: (n) => `${n} livraison(s) terminée(s)`,
    orderPaidTitle: '✅ Commande payée',
    orderRecordedTitle: '🧾 Commande enregistrée',
    numberLabel: 'Numéro : ',
    amountLabel: 'Montant : ',
    whereToPickup: 'Où récupérer ta commande',
    startingPayment: 'Lancement du paiement...',
    validateOnPhone: 'Valide le paiement sur ton téléphone',
    orDial: ' (ou compose ',
    autoRefreshHint: '. Cette page se met à jour toute seule.',
    paymentConfirmed:
      '✅ Paiement confirmé. Les boutiques peuvent maintenant préparer ta commande.',
    handoverCodesTitle: 'Codes de remise',
    handoverCodesFooter:
      'Donne chaque code seulement quand tu reçois la commande correspondante. Tu les retrouves dans « Commandes ».',
    paymentTimeout:
      "Pas de confirmation reçue. Si tu as validé le paiement, attends un instant puis appuie sur « Réessayer » : l'app vérifie d'abord l'état de ton paiement.",
    paymentRefused: 'Paiement refusé ou annulé.',
    retryPaymentBtn: 'Réessayer le paiement',
    seeMyOrders: '📦 Voir mes commandes',
    footerHome: '🏠 Accueil',
    footerCart: '🛒 Panier',
    footerOrders: '📦 Commandes',
    footerProfile: '👤 Profil',
    footerShop: '🏪 Boutique',
    footerWallet: '💰 Portefeuille',
    footerDeliveries: '🛵 Livraisons',
  },

  en: {
    locale: 'en-US',
    langBadge: '🇫🇷 FR',
    statusLabels: {
      pending: 'New',
      accepted: 'Accepted',
      preparing: 'Preparing',
      ready: 'Ready',
      delivering: 'Out for delivery',
      completed: 'Completed',
      cancelled: 'Cancelled',
    },
    payLabels: {
      unpaid: 'Awaiting payment',
      pending: 'Payment in progress',
      paid: 'Paid',
      failed: 'Payment failed',
      refunded: 'Refunded',
    },
    stepAccept: 'Accept order',
    stepPrepare: 'Start preparing',
    stepReady: 'Mark as ready',
    stepPickupDone: 'Handed to customer',
    stepDelivering: 'Out for delivery',
    partnerShop: 'Partner shop',
    otherCat: 'Other',
    ownShopErr: 'You cannot order from your own shop.',
    payStartErr: 'Payment could not be initiated.',
    loginToOrder: 'Sign in to place an order.',
    quoteNotReady: 'Total is not ready yet or minimum order amount is not reached.',
    enterDeliveryLoc: 'Enter the delivery location.',
    enterValidPhone: 'Enter a valid MTN or Orange number (e.g. 677123456).',
    enterPhoneTop: 'Enter your Mobile Money number at the top of the page, then try again.',
    shopFieldsReq: 'Enter the shop location and phone number.',
    errPrefix: 'Error: ',
    saved: 'Saved.',
    enter4Digits: 'Enter the 4-digit code given by the customer.',
    codeLocked: 'Too many wrong attempts: contact FASTER TCHOP to unlock this order.',
    codeWrong: 'Incorrect code. Check with the customer.',
    jobTaken: 'This delivery was just claimed by another deliverer.',
    multiShopNote: (n) => `Your order will be prepared by ${n} different shops.`,
    goodsTotal: 'Items',
    loginToSeeFees: 'Sign in to see fees and exact total.',
    serviceFee: 'Service fee',
    deliveryFee: 'Delivery',
    grandTotal: 'TOTAL TO PAY',
    minCartErr: (m) => `Cart too small. Minimum required: ${m}, including fees.`,
    calculatingTotal: 'Calculating total...',
    authTitle: 'Sign In / Sign Up',
    signIn: 'Sign in',
    signUp: 'Create an account',
    fullNamePh: 'Full name',
    accountType: 'Account type',
    roleClient: 'Customer',
    roleVendor: 'Vendor',
    roleDeliverer: 'Deliverer',
    shopNamePh: 'Shop name',
    shopPhonePh: 'Shop phone number',
    shopLocPh: 'Shop location',
    delivererPendingHint:
      'Your deliverer account must be approved by FASTER TCHOP before taking deliveries.',
    emailPh: 'Email address',
    passwordPh: 'Password',
    loggingIn: 'Signing in...',
    creatingAccount: 'Creating...',
    createMyAccount: 'Create my account',
    fillRequired: 'Fill in all required fields.',
    pwMin6: 'Password must be at least 6 characters.',
    shopFieldsSignup: 'Enter the shop name, phone number, and location.',
    emailUsed: 'This email is already in use. Please sign in instead.',
    signupDelivererOk: 'Account created. Your deliverer profile must be approved by FASTER TCHOP.',
    signupOk: 'Account created successfully.',
    signupConfirmEmail:
      'Account created. Check your inbox to confirm your email address before signing in.',
    logout: 'Sign out',
    locationBanner: '📍 IUC - Douala, Cameroon',
    hello: 'Hello',
    studentDefault: 'student',
    subtitle: 'What are we eating today?',
    searchPh: 'Search for a dish or drink...',
    ourCategories: 'Categories',
    categories: [
      { key: 'all', label: 'All' },
      { key: 'rice', label: 'Rice' },
      { key: 'grills', label: 'Grills' },
      { key: 'snacks', label: 'Snacks' },
      { key: 'drinks', label: 'Drinks' },
    ],
    availableDishes: '🔥 Available dishes',
    loadError: 'Loading error: ',
    addToCart: '+ Add to cart',
    noVisibleDishes:
      'No dishes visible right now. The shop must be approved to appear publicly.',
    myCart: '🛒 My cart',
    emptyCart: 'Your cart is empty.',
    continueOrder: 'Continue order',
    clearCart: '🗑 Clear cart',
    backToDishes: '← Back to dishes',
    checkoutTitle: 'Complete my order',
    howToReceive: 'How would you like to receive your meal?',
    pickup: 'Pickup',
    delivery: 'Delivery',
    deliveryLocPh: 'Delivery location (e.g. Building B, Room 12)',
    notePh: 'Note for the shop (optional, e.g. no pepper)',
    notePrefix: '📝 Note: ',
    deliveryCodeHint:
      'Delivery is handled by a deliverer or the shop. After payment, you will get a 4-digit code: only share it when you receive your order.',
    momoPhoneLabel: 'Mobile Money number to charge',
    paymentMethodLabel: 'Payment method',
    testNotice:
      'You will receive a confirmation prompt on your phone. TEST MODE: only 25 FCFA is charged regardless of total.',
    sending: 'Sending...',
    confirmOrder: 'Confirm order',
    backToCart: '← Back to cart',
    myOrdersTitle: '📦 My orders',
    loginToSeeOrders: 'Sign in to view your orders.',
    refresh: '↻ Refresh',
    momoPendingLabel: 'Mobile Money number (to pay a pending order)',
    noOrdersYet: 'You have no orders yet.',
    shopDefault: 'Shop',
    pickupPrefix: '🥡 Pickup: ',
    locUnknown: 'location not specified',
    deliveryPrefix: '🛵 Delivery: ',
    dishDefault: 'Dish',
    groupedPay: 'grouped payment: ',
    handoverCode: 'Handover code: ',
    handoverHint: 'Only share this code when you have received your order.',
    retryPay: 'Pay / Retry payment',
    myShopDefault: 'My shop',
    shopPendingApproval:
      'Your shop is awaiting approval. You will see your orders here once validated.',
    shopInfoTitle: 'Shop information',
    shopLocHint: 'Location (where customers pick up orders)',
    shopLocExample: 'e.g. Block A, ground floor, near main gate',
    phoneLabel: 'Phone',
    iDeliverCampus: 'I deliver on campus myself',
    saving: 'Saving...',
    save: 'Save',
    paidOrdersTitle: 'Paid orders',
    noPaidOrders: 'No paid orders at the moment.',
    clientPrefix: '👤 Customer: ',
    selfPickup: '🥡 Self-pickup',
    youReceive: 'You receive: ',
    waitingDeliverer:
      '⏳ Waiting for a deliverer. Prepare the order for their arrival.',
    delivererTookIt:
      '🛵 A deliverer claimed this order and is delivering it to the customer.',
    askClientCode:
      'Ask the customer for their 4-digit code when handing over the order.',
    clientCodePh: 'Customer code',
    confirmDelivery: 'Confirm delivery',
    delivererSpaceTitle: '🛵 Deliverer space',
    notDelivererAccount: 'This account is not a deliverer account.',
    delivererPendingApproval:
      'Your deliverer account is awaiting approval by FASTER TCHOP.',
    tabAvailable: (n) => `Available (${n})`,
    tabActive: (n) => `Active (${n})`,
    tabEarnings: 'Earnings',
    noAvailableJobs: 'No deliveries available right now.',
    deliverTo: '🛵 Deliver to: ',
    itemsCount: (n) => `🍽 ${n} item(s)`,
    youEarn: 'You earn: ',
    claimJob: 'Claim this delivery',
    noActiveJobs: 'No active deliveries.',
    inDeliveryTag: 'Out for delivery',
    step1Pickup: '1️⃣ Pick up at ',
    theShop: 'the shop',
    step2Deliver: '2️⃣ Deliver to: ',
    askCodeOnDropoff: 'Ask the customer for their 4-digit code upon handover.',
    totalEarnedLabel: 'Total earned',
    completedDeliveriesCount: (n) => `${n} completed delivery(ies)`,
    orderPaidTitle: '✅ Order paid',
    orderRecordedTitle: '🧾 Order recorded',
    numberLabel: 'Order ID: ',
    amountLabel: 'Amount: ',
    whereToPickup: 'Where to pick up your order',
    startingPayment: 'Starting payment...',
    validateOnPhone: 'Confirm the payment on your phone',
    orDial: ' (or dial ',
    autoRefreshHint: '. This page updates automatically.',
    paymentConfirmed:
      '✅ Payment confirmed. Shops can now prepare your order.',
    handoverCodesTitle: 'Handover codes',
    handoverCodesFooter:
      'Only give each code when you receive the corresponding order. You can also find them in "Orders".',
    paymentTimeout:
      'No confirmation received. If you approved the payment, wait a moment and tap "Retry": the app checks your payment status first.',
    paymentRefused: 'Payment declined or cancelled.',
    retryPaymentBtn: 'Retry payment',
    seeMyOrders: '📦 View my orders',
    footerHome: '🏠 Home',
    footerCart: '🛒 Cart',
    footerOrders: '📦 Orders',
    footerProfile: '👤 Profile',
    footerShop: '🏪 Shop',
    footerWallet: '💰 Wallet',
    footerDeliveries: '🛵 Deliveries',
  },
};

const matchCategoryKey = (rawCategory, key) => {
  if (!key || key === 'all') return true;
  const v = String(rawCategory || '').trim().toLowerCase();
  if (key === 'rice') return v.includes('riz') || v.includes('rice');
  if (key === 'grills') return v.includes('grill') || v.includes('brais');
  if (key === 'snacks') return v.includes('snack') || v.includes('beignet') || v.includes('frit');
  if (key === 'drinks') {
    return (
      v.includes('boisson') ||
      v.includes('drink') ||
      v.includes('jus') ||
      v.includes('juice') ||
      v.includes('soda') ||
      v.includes('eau') ||
      v.includes('water')
    );
  }
  return false;
};

const nextStep = (o, shopDelivers, t) => {
  switch (o.status) {
    case 'pending':
      return { to: 'accepted', label: t.stepAccept };
    case 'accepted':
      return { to: 'preparing', label: t.stepPrepare };
    case 'preparing':
      return { to: 'ready', label: t.stepReady };
    case 'ready':
      if (o.fulfillment_method !== 'delivery') {
        return { to: 'completed', label: t.stepPickupDone };
      }
      return shopDelivers ? { to: 'delivering', label: t.stepDelivering } : null;
    default:
      return null;
  }
};

const getCode = (o) => {
  const c = o && o.order_delivery_codes;
  if (!c) return null;
  if (Array.isArray(c)) return c[0] ? c[0].code : null;
  return c.code || null;
};

const getDeliveryPlace = (o) => (o && (o.delivery_address || o.delivery_location)) || '—';

export default function App() {
  const [screen, setScreen] = useState('home');
  const [lang, setLangState] = useState('fr');
  const [search, setSearch] = useState('');
  const [categoryKey, setCategoryKey] = useState('all');
  const [delivery, setDelivery] = useState('Retrait');
  const [payment, setPayment] = useState('Orange Money');
  const [deliveryLocation, setDeliveryLocation] = useState('');
  const [orderNote, setOrderNote] = useState('');
  const [payerPhone, setPayerPhone] = useState('');

  const [foods, setFoods] = useState([]);
  const [loadingFoods, setLoadingFoods] = useState(true);
  const [foodsError, setFoodsError] = useState('');
  const [reloadFoods, setReloadFoods] = useState(0);
  const [cart, setCart] = useState([]);
  const [cartNotice, setCartNotice] = useState('');

  const [quote, setQuote] = useState(null);
  const [quoteError, setQuoteError] = useState('');

  const [loadingOrder, setLoadingOrder] = useState(false);
  const [orderError, setOrderError] = useState('');
  const [lastOrder, setLastOrder] = useState(null);
  const [payStatus, setPayStatus] = useState('idle');
  const [payInfo, setPayInfo] = useState(null);
  const [payError, setPayError] = useState('');
  const [lastCodes, setLastCodes] = useState([]);

  const [myOrders, setMyOrders] = useState([]);
  const [loadingMyOrders, setLoadingMyOrders] = useState(false);
  const [myOrdersError, setMyOrdersError] = useState('');

  const [user, setUser] = useState(null);
  const [authMode, setAuthMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [accountType, setAccountType] = useState('student');
  const [shopName, setShopName] = useState('');
  const [shopPhone, setShopPhone] = useState('');
  const [shopLocation, setShopLocation] = useState('');
  const [loadingLogin, setLoadingLogin] = useState(false);
  const [loadingSignup, setLoadingSignup] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [signupError, setSignupError] = useState('');
  const [signupSuccess, setSignupSuccess] = useState('');

  const [myShop, setMyShop] = useState(null);
  const [editLocation, setEditLocation] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editDelivers, setEditDelivers] = useState(false);
  const [savingShop, setSavingShop] = useState(false);
  const [shopMsg, setShopMsg] = useState('');
  const [vendorOrders, setVendorOrders] = useState([]);
  const [loadingVendor, setLoadingVendor] = useState(false);
  const [vendorError, setVendorError] = useState('');
  const [codeInputs, setCodeInputs] = useState({});

  const [profile, setProfile] = useState(null);
  const [jobsTab, setJobsTab] = useState('available');
  const [availableJobs, setAvailableJobs] = useState([]);
  const [myJobs, setMyJobs] = useState([]);
  const [loadingJobs, setLoadingJobs] = useState(false);
  const [jobsError, setJobsError] = useState('');

  const [settings, setSettings] = useState({});
  const [shopReload, setShopReload] = useState(0);

  const t = UI_TEXT[lang] || UI_TEXT.fr;
  const fmtMoney = (n) => money(n, t.locale);

  const setLang = async (nextLang) => {
    const clean = nextLang === 'en' ? 'en' : 'fr';
    setLangState(clean);
    if (user && profile) {
      const nextPrefs = { ...(profile.preferences || {}), lang: clean };
      setProfile({ ...profile, preferences: nextPrefs });
      await supabase.from('profiles').update({ preferences: nextPrefs }).eq('id', user.id);
    }
  };

  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      const { data, error } = await supabase.auth.getSession();
      if (!active) return;
      if (error) {
        console.log('Erreur de session :', error.message);
        return;
      }
      if (data.session) {
        setUser(data.session.user);
        setReloadFoods((v) => v + 1);
      }
    };
    restoreSession();

    const { data: authSub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      setUser(session ? session.user : null);
      setReloadFoods((v) => v + 1);
    });

    return () => {
      active = false;
      if (authSub && authSub.subscription) {
        authSub.subscription.unsubscribe();
      }
    };
  }, []);

  const handleLogin = async () => {
    setLoginError('');
    setLoadingLogin(true);
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setLoadingLogin(false);
    if (error) {
      setLoginError(error.message);
      return;
    }
    setUser(data.user);
    setReloadFoods((v) => v + 1);
  };

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.log('Erreur de déconnexion :', error.message);
      return;
    }
    setUser(null);
    setEmail('');
    setPassword('');
    setAuthMode('login');
    setCart([]);
    setLastOrder(null);
    setPayStatus('idle');
    setMyOrders([]);
    setAvailableJobs([]);
    setMyJobs([]);
    setProfile(null);
    setReloadFoods((v) => v + 1);
    setScreen('home');
  };

  const handleSignUp = async () => {
    setSignupError('');
    setSignupSuccess('');

    if (!fullName.trim() || !email.trim() || !password) {
      setSignupError(t.fillRequired);
      return;
    }
    if (password.length < 6) {
      setSignupError(t.pwMin6);
      return;
    }
    if (
      accountType === 'vendor' &&
      (!shopName.trim() || !shopPhone.trim() || !shopLocation.trim())
    ) {
      setSignupError(t.shopFieldsSignup);
      return;
    }

    setLoadingSignup(true);

    const metadata = { full_name: fullName.trim(), requested_role: accountType };
    if (accountType === 'vendor') {
      metadata.shop_name = shopName.trim();
      metadata.shop_phone = shopPhone.trim();
      metadata.shop_location = shopLocation.trim();
    }

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { data: metadata },
    });

    setLoadingSignup(false);

    if (error) {
      setSignupError(error.message);
      return;
    }

    if (data.user && data.user.identities && data.user.identities.length === 0) {
      setSignupError(t.emailUsed);
      return;
    }

    if (data.session) {
      setUser(data.user);
      setReloadFoods((v) => v + 1);
      setSignupSuccess(
        accountType === 'deliverer' ? t.signupDelivererOk : t.signupOk
      );
    } else {
      setSignupSuccess(t.signupConfirmEmail);
    }
  };

  useEffect(() => {
    let active = true;
    const curT = UI_TEXT[lang] || UI_TEXT.fr;

    const loadFoods = async () => {
      setLoadingFoods(true);
      setFoodsError('');

      const { data, error } = await supabase
        .from('products')
        .select('id, shop_id, name, category, price_fcfa, image_url, shops(name, location_text)')
        .eq('is_available', true)
        .order('created_at', { ascending: true });

      if (!active) return;

      if (error) {
        setFoodsError(error.message);
        setFoods([]);
      } else {
        setFoods(
          (data || []).map((item) => ({
            id: item.id,
            shop_id: item.shop_id,
            shopName: (item.shops && item.shops.name) || curT.partnerShop,
            shopLocation: (item.shops && item.shops.location_text) || '',
            name: item.name,
            price: item.price_fcfa,
            category: item.category || curT.otherCat,
            image: item.image_url || fallbackImages[item.name],
          }))
        );
      }
      setLoadingFoods(false);
    };

    loadFoods();
    return () => {
      active = false;
    };
  }, [reloadFoods, lang]);

  const addToCart = (food) => {
    if (myShop && food.shop_id === myShop.id) {
      setCartNotice(t.ownShopErr);
      return;
    }
    setCartNotice('');
    setCart((old) => {
      const found = old.find((item) => item.id === food.id);
      if (found) {
        return old.map((item) =>
          item.id === food.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...old, { ...food, quantity: 1 }];
    });
  };

  const changeQuantity = (id, amount) => {
    setCart((old) =>
      old
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + amount } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const clearCart = () => {
    setCart([]);
    setCartNotice('');
  };

  const total = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const shopCount = new Set(cart.map((i) => i.shop_id)).size;

  useEffect(() => {
    if (!user || cart.length === 0 || (screen !== 'cart' && screen !== 'checkout')) {
      setQuote(null);
      setQuoteError('');
      return;
    }
    let active = true;
    setQuote(null);
    setQuoteError('');
    supabase
      .rpc('calc_quote', {
        p_items: cart.map((i) => ({ product_id: i.id, quantity: i.quantity })),
        p_fulfillment: delivery === 'Livraison' ? 'delivery' : 'pickup',
      })
      .then(({ data, error }) => {
        if (!active) return;
        if (error) setQuoteError(error.message);
        else setQuote(data);
      });
    return () => {
      active = false;
    };
  }, [cart, delivery, screen, user]);

  const canPay = !!user && !!quote && quote.min_ok && cart.length > 0;

  const startPayment = async (checkoutId) => {
    setPayError('');
    setPayInfo(null);
    setPayStatus('starting');

    const { data, error } = await supabase.functions.invoke(PAYMENT_FUNCTION, {
      body: {
        action: 'start',
        checkout_id: checkoutId,
        phone: normalizePhone(payerPhone),
      },
    });

    if (error || !data || data.error) {
      setPayError(
        (data && data.error) ||
          (error && error.message) ||
          t.payStartErr
      );
      setPayStatus('failed');
      return;
    }

    setPayInfo(data);
    setPayStatus(data.status === 'paid' ? 'paid' : 'waiting');
  };

  useEffect(() => {
    if (screen !== 'done' || !lastOrder || payStatus !== 'waiting') return;
    let cancelled = false;
    let tries = 0;

    const timer = setInterval(async () => {
      tries += 1;
      const { data, error } = await supabase.functions.invoke(PAYMENT_FUNCTION, {
        body: { action: 'check', checkout_id: lastOrder.id },
      });
      if (cancelled) return;

      if (!error && data && data.error) setPayError(data.error);

      if (!error && data) {
        if (data.status === 'paid') {
          setPayStatus('paid');
          return;
        }
        if (data.status === 'failed') {
          setPayStatus('failed');
          return;
        }
      }
      if (tries >= 30) setPayStatus('timeout');
    }, 4000);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [screen, lastOrder, payStatus]);

  useEffect(() => {
    if (payStatus !== 'paid' || !lastOrder || lastOrder.pickup) return;
    supabase
      .from('orders')
      .select('id, shops(name), order_delivery_codes(code)')
      .eq('checkout_id', lastOrder.id)
      .then(({ data }) => setLastCodes(data || []));
  }, [payStatus, lastOrder]);

  const handlePlaceOrder = async () => {
    setOrderError('');

    if (!user) {
      setOrderError(t.loginToOrder);
      return;
    }
    if (!quote || !quote.min_ok) {
      setOrderError(t.quoteNotReady);
      return;
    }
    if (delivery === 'Livraison' && !deliveryLocation.trim()) {
      setOrderError(t.enterDeliveryLoc);
      return;
    }
    if (!normalizePhone(payerPhone)) {
      setOrderError(t.enterValidPhone);
      return;
    }

    setLoadingOrder(true);

    const { data, error } = await supabase.rpc('create_checkout', {
      p_items: cart.map((i) => ({ product_id: i.id, quantity: i.quantity })),
      p_fulfillment: delivery === 'Livraison' ? 'delivery' : 'pickup',
      p_delivery_address: delivery === 'Livraison' ? deliveryLocation.trim() : null,
      p_note: orderNote.trim() || null,
      p_payment: payment === 'MTN Mobile Money' ? 'mtn_momo' : 'orange_money',
    });

    setLoadingOrder(false);

    if (error) {
      console.log('create_checkout error:', JSON.stringify(error));
      setOrderError(error.message);
      setReloadFoods((v) => v + 1);
      return;
    }

    const orderShops = [];
    cart.forEach((i) => {
      if (!orderShops.find((s) => s.id === i.shop_id)) {
        orderShops.push({ id: i.shop_id, name: i.shopName, location: i.shopLocation });
      }
    });
    setLastCodes([]);
    setLastOrder({
      id: data,
      total: quote.grand_total,
      shops: orderShops,
      pickup: delivery === 'Retrait',
    });
    setOrderNote('');
    clearCart();
    setScreen('done');
    startPayment(data);
  };

  const loadMyOrders = async () => {
    if (!user) return;
    setLoadingMyOrders(true);
    setMyOrdersError('');
    const { data, error } = await supabase
      .from('orders')
      .select(
        'id, status, payment_status, fulfillment_method, delivery_address, delivery_location, note, created_at, subtotal_fcfa, service_fee_fcfa, delivery_fee_fcfa, checkout_id, shops(name, location_text), checkouts(grand_total_fcfa), order_items(quantity, products(name)), order_delivery_codes(code)'
      )
      .eq('buyer_id', user.id)
      .order('created_at', { ascending: false })
      .limit(30);
    setLoadingMyOrders(false);
    if (error) {
      setMyOrdersError(error.message);
      setMyOrders([]);
      return;
    }
    setMyOrders(data || []);
  };

  useEffect(() => {
    if (screen === 'orders' && user) loadMyOrders();
  }, [screen, user]);

  const resumePayment = (o) => {
    if (!normalizePhone(payerPhone)) {
      setMyOrdersError(t.enterPhoneTop);
      return;
    }
    setMyOrdersError('');
    setLastCodes([]);
    setLastOrder({
      id: o.checkout_id,
      total: o.checkouts ? o.checkouts.grand_total_fcfa : 0,
      shops: [],
      pickup: o.fulfillment_method === 'pickup',
    });
    setScreen('done');
    startPayment(o.checkout_id);
  };

  useEffect(() => {
    if (!user) {
      setMyShop(null);
      setVendorOrders([]);
      return;
    }
    supabase
      .from('shops')
      .select('id, name, status, location_text, contact_phone, offers_delivery')
      .eq('owner_id', user.id)
      .maybeSingle()
      .then(({ data }) => {
        setMyShop(data || null);
        if (data) {
          setEditLocation(data.location_text || '');
          setEditPhone(data.contact_phone || '');
          setEditDelivers(!!data.offers_delivery);
        }
      });
  }, [user, shopReload]);

  const saveShop = async () => {
    if (!myShop) return;
    setShopMsg('');
    if (!editLocation.trim() || !editPhone.trim()) {
      setShopMsg(t.shopFieldsReq);
      return;
    }
    setSavingShop(true);
    const patch = {
      location_text: editLocation.trim(),
      contact_phone: editPhone.trim(),
      offers_delivery: editDelivers,
    };
    const { error } = await supabase.from('shops').update(patch).eq('id', myShop.id);
    setSavingShop(false);
    if (error) {
      setShopMsg(t.errPrefix + error.message);
      return;
    }
    setMyShop({ ...myShop, ...patch });
    setShopMsg(t.saved);
    setReloadFoods((v) => v + 1);
  };

  const loadVendorOrders = async () => {
    if (!myShop) return;
    setLoadingVendor(true);
    setVendorError('');

    const { data, error } = await supabase
      .from('orders')
      .select(
        'id, status, fulfillment_method, delivery_address, delivery_location, note, created_at, seller_net_fcfa, deliverer_share_fcfa, deliverer_id, buyer_name, order_items(quantity, unit_price_fcfa, products(name))'
      )
      .eq('shop_id', myShop.id)
      .eq('payment_status', 'paid')
      .order('created_at', { ascending: false });

    setLoadingVendor(false);

    if (error) {
      setVendorError(error.message);
      setVendorOrders([]);
      return;
    }
    setVendorOrders(data || []);
  };

  useEffect(() => {
    if (screen === 'vendor' && myShop && myShop.status === 'approved') {
      loadVendorOrders();
    }
  }, [screen, myShop]);

  const advanceOrder = async (order, to) => {
    setVendorError('');
    const { error } = await supabase.rpc('update_order_status', {
      p_order: order.id,
      p_status: to,
    });
    if (error) {
      setVendorError(error.message);
      return;
    }
    loadVendorOrders();
  };

  const confirmDelivery = async (order) => {
    setVendorError('');
    setJobsError('');
    const code = (codeInputs[order.id] || '').trim();
    const fail = (msg) => {
      setVendorError(msg);
      setJobsError(msg);
    };
    if (!/^\d{4}$/.test(code)) {
      fail(t.enter4Digits);
      return;
    }
    const { data, error } = await supabase.rpc('confirm_delivery', {
      p_order: order.id,
      p_code: code,
    });
    if (error) {
      fail(error.message);
      return;
    }
    if (data === 'ok') {
      setCodeInputs((old) => ({ ...old, [order.id]: '' }));
      loadVendorOrders();
      loadJobs();
    } else if (data === 'locked') {
      fail(t.codeLocked);
    } else {
      fail(t.codeWrong);
    }
  };

  const loadProfile = async () => {
    if (!user) {
      setProfile(null);
      return;
    }
    const { data } = await supabase
      .from('profiles')
      .select('id, role, deliverer_status, full_name, phone, avatar_url, campus_id, is_online, preferences, privacy')
      .eq('id', user.id)
      .maybeSingle();
    setProfile(data || null);
    const pLang = data && data.preferences && data.preferences.lang;
    if (pLang === 'fr' || pLang === 'en') {
      setLangState(pLang);
    }
  };

  useEffect(() => {
    loadProfile();
  }, [user]);

  const isDeliverer = !!profile && (profile.role === 'deliverer' || !!profile.deliverer_status);
  const delivererApproved =
    !!profile && profile.role === 'deliverer' && profile.deliverer_status === 'approved';
  const canAccessWallet = !!user && (!!myShop || isDeliverer);

  useEffect(() => {
    if (screen === 'wallet' && !canAccessWallet) {
      setScreen('home');
    }
  }, [screen, canAccessWallet]);

  useEffect(() => {
    if (!user) {
      setSettings({});
      return;
    }
    supabase.rpc('get_platform_settings').then(({ data }) => {
      const m = {};
      (data || []).forEach((r) => {
        m[r.key] = Number(r.value);
      });
      setSettings(m);
    });
  }, [user]);

  const deliveryEnabled = settings.delivery_enabled !== 0;

  useEffect(() => {
    if (!deliveryEnabled && delivery === 'Livraison') setDelivery('Retrait');
  }, [deliveryEnabled, delivery]);

  const profileId = profile ? profile.id : null;
  useEffect(() => {
    const d = profile && profile.preferences && profile.preferences.default_fulfillment;
    if (d === 'Livraison' && deliveryEnabled) setDelivery('Livraison');
  }, [profileId, deliveryEnabled]);

  const loadJobs = async () => {
    if (!delivererApproved || !user) return;
    setLoadingJobs(true);
    setJobsError('');
    const [avail, mine] = await Promise.all([
      supabase.rpc('deliverer_available_orders'),
      supabase
        .from('orders')
        .select(
          'id, status, delivery_address, delivery_location, created_at, deliverer_share_fcfa, buyer_name, shops(name, location_text), order_items(quantity, products(name))'
        )
        .eq('deliverer_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50),
    ]);
    setLoadingJobs(false);
    const err = avail.error || mine.error;
    if (err) {
      setJobsError(err.message);
      return;
    }
    setAvailableJobs(avail.data || []);
    setMyJobs(mine.data || []);
  };

  useEffect(() => {
    if (screen !== 'deliverer' || !delivererApproved || !user) return;
    loadJobs();
    const timer = setInterval(loadJobs, 15000);
    return () => clearInterval(timer);
  }, [screen, delivererApproved, user]);

  const claimJob = async (id) => {
    setJobsError('');
    const { data, error } = await supabase.rpc('claim_delivery', { p_order: id });
    if (error) {
      setJobsError(error.message);
      return;
    }
    if (!data) {
      setJobsError(t.jobTaken);
    } else {
      setJobsTab('mine');
    }
    loadJobs();
  };

  const activeJobs = myJobs.filter((o) => o.status === 'delivering');
  const doneJobs = myJobs.filter((o) => o.status === 'completed');
  const totalEarned = doneJobs.reduce((sum, o) => sum + Number(o.deliverer_share_fcfa || 0), 0);

  const filteredFoods = foods.filter(
    (food) =>
      food.name.toLowerCase().includes(search.toLowerCase()) &&
      matchCategoryKey(food.category, categoryKey)
  );

  const button = (label, action, active = false) => (
    <TouchableOpacity
      onPress={action}
      style={[styles.choice, active && styles.activeChoice]}>
      <Text style={{ color: active ? C.white : C.green, fontWeight: 'bold' }}>
        {label}
      </Text>
    </TouchableOpacity>
  );

  const totalsBlock = (
    <>
      {shopCount > 1 && (
        <Text style={styles.muted}>{t.multiShopNote(shopCount)}</Text>
      )}
      <Text style={styles.total}>{t.goodsTotal} : {fmtMoney(total)}</Text>

      {!user && (
        <Text style={styles.muted}>{t.loginToSeeFees}</Text>
      )}

      {user && quote && (
        <>
          <Text style={styles.total}>{t.serviceFee} : {fmtMoney(quote.service_fee)}</Text>
          {quote.delivery_fee > 0 && (
            <Text style={styles.total}>{t.deliveryFee} : {fmtMoney(quote.delivery_fee)}</Text>
          )}
          <Text style={styles.total}>{t.grandTotal} : {fmtMoney(quote.grand_total)}</Text>
          {!quote.min_ok && (
            <Text style={{ color: 'red', margin: 15 }}>
              {t.minCartErr(fmtMoney(quote.min_order))}
            </Text>
          )}
        </>
      )}

      {user && !quote && quoteError === '' && (
        <Text style={styles.muted}>{t.calculatingTotal}</Text>
      )}

      {quoteError !== '' && (
        <Text style={{ color: 'red', margin: 15 }}>{quoteError}</Text>
      )}
    </>
  );

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={C.green} barStyle="light-content" />

      <View style={styles.top}>
        <Text style={styles.logo}>
          FASTER <Text style={{ color: C.orange }}>TCHOP</Text>
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <TouchableOpacity
            onPress={() => setLang(lang === 'fr' ? 'en' : 'fr')}
            style={{
              backgroundColor: 'rgba(255,255,255,0.16)',
              paddingHorizontal: 10,
              paddingVertical: 5,
              borderRadius: 12,
            }}>
            <Text style={{ color: C.white, fontWeight: 'bold', fontSize: 12 }}>
              {t.langBadge}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setScreen('cart')}>
            <Text style={styles.cartIcon}>🛒 {cartCount}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {screen === 'home' && (
        <ScrollView keyboardShouldPersistTaps="handled">
          {!user ? (
            <View style={{ padding: 20, backgroundColor: C.white }}>
              <Text style={styles.title}>{t.authTitle}</Text>

              <View style={styles.choices}>
                {button(t.signIn, () => setAuthMode('login'), authMode === 'login')}
                {button(t.signUp, () => setAuthMode('signup'), authMode === 'signup')}
              </View>

              {authMode === 'signup' && (
                <>
                  <TextInput
                    placeholder={t.fullNamePh}
                    value={fullName}
                    onChangeText={setFullName}
                    style={styles.input}
                  />
                  <Text style={styles.label}>{t.accountType}</Text>
                  <View style={styles.choices}>
                    {button(t.roleClient, () => setAccountType('student'), accountType === 'student')}
                    {button(t.roleVendor, () => setAccountType('vendor'), accountType === 'vendor')}
                    {button(t.roleDeliverer, () => setAccountType('deliverer'), accountType === 'deliverer')}
                  </View>

                  {accountType === 'vendor' && (
                    <>
                      <TextInput
                        placeholder={t.shopNamePh}
                        value={shopName}
                        onChangeText={setShopName}
                        style={styles.input}
                      />
                      <TextInput
                        placeholder={t.shopPhonePh}
                        value={shopPhone}
                        onChangeText={setShopPhone}
                        keyboardType="phone-pad"
                        style={styles.input}
                      />
                      <TextInput
                        placeholder={t.shopLocPh}
                        value={shopLocation}
                        onChangeText={setShopLocation}
                        style={styles.input}
                      />
                    </>
                  )}

                  {accountType === 'deliverer' && (
                    <Text style={styles.muted}>{t.delivererPendingHint}</Text>
                  )}
                </>
              )}

              <TextInput
                placeholder={t.emailPh}
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                style={styles.input}
              />
              <TextInput
                placeholder={t.passwordPh}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                style={styles.input}
              />

              {authMode === 'login' ? (
                <TouchableOpacity
                  onPress={handleLogin}
                  disabled={loadingLogin}
                  style={styles.choice}>
                  <Text style={{ color: C.green, fontWeight: 'bold' }}>
                    {loadingLogin ? t.loggingIn : t.signIn}
                  </Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  onPress={handleSignUp}
                  disabled={loadingSignup}
                  style={styles.choice}>
                  <Text style={{ color: C.green, fontWeight: 'bold' }}>
                    {loadingSignup ? t.creatingAccount : t.createMyAccount}
                  </Text>
                </TouchableOpacity>
              )}

              {authMode === 'login' && loginError !== '' && (
                <Text style={{ color: 'red', marginTop: 10 }}>{loginError}</Text>
              )}
              {authMode === 'signup' && signupError !== '' && (
                <Text style={{ color: 'red', marginTop: 10 }}>{signupError}</Text>
              )}
              {authMode === 'signup' && signupSuccess !== '' && (
                <Text style={{ color: C.green, marginTop: 10 }}>{signupSuccess}</Text>
              )}
            </View>
          ) : (
            <TouchableOpacity
              onPress={handleLogout}
              style={[styles.choice, { margin: 10 }]}>
              <Text style={{ color: C.green, fontWeight: 'bold' }}>{t.logout}</Text>
            </TouchableOpacity>
          )}

          <View style={styles.header}>
            <Text style={styles.location}>{t.locationBanner}</Text>
            <Text style={styles.welcome}>
              {t.hello} {profile && profile.full_name ? profile.full_name.split(' ')[0] : t.studentDefault} 👋
            </Text>
            <Text style={styles.subtitle}>{t.subtitle}</Text>
          </View>

          <TextInput
            style={styles.search}
            placeholder={t.searchPh}
            value={search}
            onChangeText={setSearch}
          />

          <Text style={styles.title}>{t.ourCategories}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {t.categories.map((cat) => (
              <View key={cat.key}>
                {button(cat.label, () => setCategoryKey(cat.key), categoryKey === cat.key)}
              </View>
            ))}
          </ScrollView>

          <Text style={styles.title}>{t.availableDishes}</Text>

          {cartNotice !== '' && (
            <Text style={{ color: 'red', marginHorizontal: 16 }}>{cartNotice}</Text>
          )}

          {loadingFoods && <ActivityIndicator size="large" color={C.green} />}

          {foodsError !== '' && (
            <Text style={styles.muted}>{t.loadError}{foodsError}</Text>
          )}

          {filteredFoods.map((food) => (
            <View style={styles.foodCard} key={food.id}>
              {!!food.image && (
                <Image source={{ uri: food.image }} style={styles.foodImage} />
              )}
              <View style={styles.foodInfo}>
                <Text style={styles.foodName}>{food.name}</Text>
                <Text style={styles.price}>{fmtMoney(food.price)}</Text>
                <Text style={styles.muted}>🏪 {food.shopName}</Text>
                {!!food.shopLocation && (
                  <Text style={styles.muted}>📍 {food.shopLocation}</Text>
                )}
                <TouchableOpacity
                  style={styles.orderButton}
                  onPress={() => addToCart(food)}>
                  <Text style={styles.orderText}>{t.addToCart}</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}

          {!loadingFoods && !foodsError && filteredFoods.length === 0 && (
            <Text style={styles.muted}>{t.noVisibleDishes}</Text>
          )}
        </ScrollView>
      )}

      {screen === 'cart' && (
        <ScrollView>
          <Text style={styles.title}>{t.myCart}</Text>

          {cart.length === 0 ? (
            <Text style={styles.muted}>{t.emptyCart}</Text>
          ) : (
            cart.map((item) => (
              <View style={styles.cartItem} key={item.id}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.foodName}>{item.name}</Text>
                  <Text style={styles.price}>{fmtMoney(item.price)}</Text>
                  <Text style={[styles.muted, { marginHorizontal: 0 }]}>
                    🏪 {item.shopName}
                  </Text>
                </View>
                <TouchableOpacity onPress={() => changeQuantity(item.id, -1)}>
                  <Text style={styles.counter}>−</Text>
                </TouchableOpacity>
                <Text style={styles.quantity}>{item.quantity}</Text>
                <TouchableOpacity onPress={() => changeQuantity(item.id, 1)}>
                  <Text style={styles.counter}>+</Text>
                </TouchableOpacity>
              </View>
            ))
          )}

          {cart.length > 0 && (
            <View style={{ padding: 16 }}>
              {totalsBlock}
              <TouchableOpacity
                style={[styles.orderButton, !canPay && { opacity: 0.5 }]}
                disabled={!canPay}
                onPress={() => setScreen('checkout')}>
                <Text style={styles.orderText}>{t.continueOrder}</Text>
              </TouchableOpacity>
            </View>
          )}

          {cart.length > 0 && (
            <TouchableOpacity onPress={clearCart}>
              <Text style={styles.back}>{t.clearCart}</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity onPress={() => setScreen('home')}>
            <Text style={styles.back}>{t.backToDishes}</Text>
          </TouchableOpacity>
        </ScrollView>
      )}

      {screen === 'checkout' && (
        <ScrollView keyboardShouldPersistTaps="handled">
          <Text style={styles.title}>{t.checkoutTitle}</Text>

          <Text style={styles.label}>{t.howToReceive}</Text>
          <View style={styles.choices}>
            {button(t.pickup, () => setDelivery('Retrait'), delivery === 'Retrait')}
            {deliveryEnabled &&
              button(t.delivery, () => setDelivery('Livraison'), delivery === 'Livraison')}
          </View>

          {delivery === 'Livraison' && (
            <>
              <TextInput
                placeholder={t.deliveryLocPh}
                value={deliveryLocation}
                onChangeText={setDeliveryLocation}
                style={[styles.input, { marginHorizontal: 16 }]}
              />
              <Text style={styles.muted}>{t.deliveryCodeHint}</Text>
            </>
          )}

          <TextInput
            placeholder={t.notePh}
            value={orderNote}
            onChangeText={setOrderNote}
            style={[styles.input, { marginHorizontal: 16, marginTop: 10 }]}
          />

          <Text style={styles.label}>{t.momoPhoneLabel}</Text>
          <TextInput
            placeholder="6XXXXXXXX"
            value={payerPhone}
            onChangeText={setPayerPhone}
            keyboardType="phone-pad"
            style={[styles.input, { marginHorizontal: 16 }]}
          />

          <Text style={styles.label}>{t.paymentMethodLabel}</Text>
          {button('🟠 Orange Money', () => setPayment('Orange Money'), payment === 'Orange Money')}
          {button(
            '🟡 MTN Mobile Money',
            () => setPayment('MTN Mobile Money'),
            payment === 'MTN Mobile Money'
          )}

          {totalsBlock}

          <View style={styles.notice}>
            <Text style={styles.muted}>{t.testNotice}</Text>
          </View>

          {orderError !== '' && (
            <Text style={{ color: 'red', margin: 16 }}>{orderError}</Text>
          )}

          <TouchableOpacity
            style={[
              styles.orderButton,
              { marginHorizontal: 16 },
              (!canPay || loadingOrder) && { opacity: 0.5 },
            ]}
            disabled={!canPay || loadingOrder}
            onPress={handlePlaceOrder}>
            <Text style={styles.orderText}>
              {loadingOrder ? t.sending : t.confirmOrder}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => setScreen('cart')}>
            <Text style={styles.back}>{t.backToCart}</Text>
          </TouchableOpacity>
        </ScrollView>
      )}

      {screen === 'orders' && (
        <ScrollView keyboardShouldPersistTaps="handled">
          <Text style={styles.title}>{t.myOrdersTitle}</Text>

          {!user && (
            <Text style={styles.muted}>{t.loginToSeeOrders}</Text>
          )}

          {user && (
            <>
              <TouchableOpacity onPress={loadMyOrders}>
                <Text style={styles.back}>{t.refresh}</Text>
              </TouchableOpacity>

              {myOrders.some((o) => o.payment_status !== 'paid') && (
                <>
                  <Text style={styles.label}>{t.momoPendingLabel}</Text>
                  <TextInput
                    placeholder="6XXXXXXXX"
                    value={payerPhone}
                    onChangeText={setPayerPhone}
                    keyboardType="phone-pad"
                    style={[styles.input, { marginHorizontal: 16 }]}
                  />
                </>
              )}

              {myOrdersError !== '' && (
                <Text style={{ color: 'red', margin: 16 }}>{myOrdersError}</Text>
              )}

              {loadingMyOrders && <ActivityIndicator size="large" color={C.green} />}

              {!loadingMyOrders && myOrders.length === 0 && (
                <Text style={styles.muted}>{t.noOrdersYet}</Text>
              )}

              {myOrders.map((o) => {
                const code = getCode(o);
                const notPaid = o.payment_status !== 'paid';
                const open = o.status !== 'completed' && o.status !== 'cancelled';
                const amount =
                  Number(o.subtotal_fcfa || 0) +
                  Number(o.service_fee_fcfa || 0) +
                  Number(o.delivery_fee_fcfa || 0);
                return (
                  <View style={styles.foodCard} key={o.id}>
                    <View style={styles.foodInfo}>
                      <Text style={styles.foodName}>
                        #{String(o.id).slice(-6).toUpperCase()} · {t.statusLabels[o.status] || o.status}
                      </Text>
                      <Text style={styles.muted}>
                        💳 {t.payLabels[o.payment_status] || o.payment_status}
                      </Text>
                      <Text style={styles.muted}>
                        🏪 {o.shops ? o.shops.name : t.shopDefault}
                      </Text>
                      {o.fulfillment_method === 'pickup' ? (
                        <Text style={styles.muted}>
                          {t.pickupPrefix}
                          {o.shops && o.shops.location_text
                            ? o.shops.location_text
                            : t.locUnknown}
                        </Text>
                      ) : (
                        <Text style={styles.muted}>
                          {t.deliveryPrefix}{getDeliveryPlace(o)}
                        </Text>
                      )}
                      {!!o.note && (
                        <Text style={styles.muted}>
                          {t.notePrefix}{o.note}
                        </Text>
                      )}
                      {(o.order_items || []).map((it, idx) => (
                        <Text key={idx} style={styles.muted}>
                          {it.quantity} × {it.products ? it.products.name : t.dishDefault}
                        </Text>
                      ))}
                      <Text style={styles.price}>
                        {fmtMoney(amount)}
                        {o.checkouts && o.checkouts.grand_total_fcfa
                          ? ' (' + t.groupedPay + fmtMoney(o.checkouts.grand_total_fcfa) + ')'
                          : ''}
                      </Text>

                      {o.fulfillment_method === 'delivery' && !!code && !notPaid && open && (
                        <View style={styles.notice}>
                          <Text style={[styles.muted, { marginHorizontal: 0, fontWeight: 'bold' }]}>
                            {t.handoverCode}{code}
                          </Text>
                          <Text style={[styles.muted, { marginHorizontal: 0 }]}>
                            {t.handoverHint}
                          </Text>
                        </View>
                      )}

                      {notPaid && o.checkout_id && o.status !== 'cancelled' && (
                        <TouchableOpacity
                          style={styles.orderButton}
                          onPress={() => resumePayment(o)}>
                          <Text style={styles.orderText}>{t.retryPay}</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  </View>
                );
              })}
            </>
          )}

          <TouchableOpacity onPress={() => setScreen('home')}>
            <Text style={styles.back}>{t.backToDishes}</Text>
          </TouchableOpacity>
        </ScrollView>
      )}

      {screen === 'vendor' && (
        <ScrollView keyboardShouldPersistTaps="handled">
          <Text style={styles.title}>🏪 {myShop ? myShop.name : t.myShopDefault}</Text>

          {myShop && myShop.status !== 'approved' && (
            <Text style={styles.muted}>{t.shopPendingApproval}</Text>
          )}

          {myShop && (
            <View style={styles.foodCard}>
              <View style={styles.foodInfo}>
                <Text style={styles.foodName}>{t.shopInfoTitle}</Text>
                <Text style={styles.muted}>{t.shopLocHint}</Text>
                <TextInput
                  value={editLocation}
                  onChangeText={setEditLocation}
                  placeholder={t.shopLocExample}
                  style={[styles.input, { marginTop: 8 }]}
                />
                <Text style={styles.muted}>{t.phoneLabel}</Text>
                <TextInput
                  value={editPhone}
                  onChangeText={setEditPhone}
                  keyboardType="phone-pad"
                  placeholder="6XXXXXXXX"
                  style={[styles.input, { marginTop: 8 }]}
                />
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                  <Switch value={editDelivers} onValueChange={setEditDelivers} />
                  <Text style={{ color: C.green, fontWeight: 'bold', marginLeft: 10, flex: 1 }}>
                    {t.iDeliverCampus}
                  </Text>
                </View>
                {shopMsg !== '' && <Text style={styles.muted}>{shopMsg}</Text>}
                <TouchableOpacity
                  style={[styles.orderButton, savingShop && { opacity: 0.5 }]}
                  disabled={savingShop}
                  onPress={saveShop}>
                  <Text style={styles.orderText}>
                    {savingShop ? t.saving : t.save}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {myShop && myShop.status === 'approved' && (
            <>
              <Text style={styles.title}>{t.paidOrdersTitle}</Text>
              <TouchableOpacity onPress={loadVendorOrders}>
                <Text style={styles.back}>{t.refresh}</Text>
              </TouchableOpacity>

              {vendorError !== '' && (
                <Text style={{ color: 'red', margin: 16 }}>{vendorError}</Text>
              )}

              {loadingVendor && <ActivityIndicator size="large" color={C.green} />}

              {!loadingVendor && vendorOrders.length === 0 && (
                <Text style={styles.muted}>{t.noPaidOrders}</Text>
              )}

              {vendorOrders.map((o) => {
                const step = nextStep(o, !!myShop.offers_delivery, t);
                const byDeliverer = !!o.deliverer_id;
                const youGet =
                  Number(o.seller_net_fcfa || 0) +
                  (o.fulfillment_method === 'delivery' && !byDeliverer
                    ? Number(o.deliverer_share_fcfa || 0)
                    : 0);
                return (
                  <View style={styles.foodCard} key={o.id}>
                    <View style={styles.foodInfo}>
                      <Text style={styles.foodName}>
                        #{String(o.id).slice(-6).toUpperCase()} ·{' '}
                        {t.statusLabels[o.status] || o.status}
                      </Text>
                      {!!o.buyer_name && (
                        <Text style={styles.muted}>{t.clientPrefix}{o.buyer_name}</Text>
                      )}
                      <Text style={styles.muted}>
                        {o.fulfillment_method === 'delivery'
                          ? t.deliveryPrefix + getDeliveryPlace(o)
                          : t.selfPickup}
                      </Text>
                      {!!o.note && (
                        <View style={[styles.notice, { marginHorizontal: 0, marginTop: 8, marginBottom: 4 }]}>
                          <Text style={[styles.muted, { marginHorizontal: 0, marginTop: 0, fontWeight: 'bold', color: C.green }]}>
                            {t.notePrefix}{o.note}
                          </Text>
                        </View>
                      )}
                      {(o.order_items || []).map((it, idx) => (
                        <Text key={idx} style={styles.muted}>
                          {it.quantity} × {it.products ? it.products.name : t.dishDefault} —{' '}
                          {fmtMoney(it.unit_price_fcfa)}
                        </Text>
                      ))}
                      <Text style={styles.price}>{t.youReceive}{fmtMoney(youGet)}</Text>

                      {step && (
                        <TouchableOpacity
                          style={styles.orderButton}
                          onPress={() => advanceOrder(o, step.to)}>
                          <Text style={styles.orderText}>{step.label}</Text>
                        </TouchableOpacity>
                      )}

                      {o.status === 'ready' &&
                        o.fulfillment_method === 'delivery' &&
                        !myShop.offers_delivery && (
                          <Text style={styles.muted}>{t.waitingDeliverer}</Text>
                        )}

                      {o.status === 'delivering' && byDeliverer && (
                        <Text style={styles.muted}>{t.delivererTookIt}</Text>
                      )}

                      {o.status === 'delivering' && !byDeliverer && (
                        <>
                          <Text style={styles.muted}>{t.askClientCode}</Text>
                          <TextInput
                            value={codeInputs[o.id] || ''}
                            onChangeText={(txt) =>
                              setCodeInputs((old) => ({ ...old, [o.id]: txt }))
                            }
                            keyboardType="number-pad"
                            maxLength={4}
                            placeholder={t.clientCodePh}
                            style={[styles.input, { marginTop: 8 }]}
                          />
                          <TouchableOpacity
                            style={styles.orderButton}
                            onPress={() => confirmDelivery(o)}>
                            <Text style={styles.orderText}>{t.confirmDelivery}</Text>
                          </TouchableOpacity>
                        </>
                      )}
                    </View>
                  </View>
                );
              })}
            </>
          )}

          <TouchableOpacity onPress={() => setScreen('home')}>
            <Text style={styles.back}>{t.backToDishes}</Text>
          </TouchableOpacity>
        </ScrollView>
      )}

      {screen === 'deliverer' && (
        <ScrollView keyboardShouldPersistTaps="handled">
          <Text style={styles.title}>{t.delivererSpaceTitle}</Text>

          {!isDeliverer && (
            <Text style={styles.muted}>{t.notDelivererAccount}</Text>
          )}
          {isDeliverer && !delivererApproved && (
            <Text style={styles.muted}>{t.delivererPendingApproval}</Text>
          )}

          {delivererApproved && (
            <>
              <View style={styles.choices}>
                {button(
                  t.tabAvailable(availableJobs.length),
                  () => setJobsTab('available'),
                  jobsTab === 'available'
                )}
                {button(
                  t.tabActive(activeJobs.length),
                  () => setJobsTab('mine'),
                  jobsTab === 'mine'
                )}
                {button(t.tabEarnings, () => setJobsTab('earnings'), jobsTab === 'earnings')}
              </View>

              <TouchableOpacity onPress={loadJobs}>
                <Text style={styles.back}>{t.refresh}</Text>
              </TouchableOpacity>

              {jobsError !== '' && (
                <Text style={{ color: 'red', margin: 16 }}>{jobsError}</Text>
              )}

              {loadingJobs && <ActivityIndicator size="large" color={C.green} />}

              {jobsTab === 'available' && (
                <>
                  {!loadingJobs && availableJobs.length === 0 && (
                    <Text style={styles.muted}>{t.noAvailableJobs}</Text>
                  )}
                  {availableJobs.map((j) => (
                    <View style={styles.foodCard} key={j.id}>
                      <View style={styles.foodInfo}>
                        <Text style={styles.foodName}>#{String(j.id).slice(-6).toUpperCase()}</Text>
                        <Text style={styles.muted}>
                          🏪 {j.shop_name} — 📍 {j.shop_location || '—'}
                        </Text>
                        <Text style={styles.muted}>
                          {t.deliverTo}{getDeliveryPlace(j)}
                        </Text>
                        <Text style={styles.muted}>{t.itemsCount(j.items_count)}</Text>
                        <Text style={styles.price}>
                          {t.youEarn}{fmtMoney(j.deliverer_share_fcfa)}
                        </Text>
                        <TouchableOpacity
                          style={styles.orderButton}
                          onPress={() => claimJob(j.id)}>
                          <Text style={styles.orderText}>{t.claimJob}</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  ))}
                </>
              )}

              {jobsTab === 'mine' && (
                <>
                  {!loadingJobs && activeJobs.length === 0 && (
                    <Text style={styles.muted}>{t.noActiveJobs}</Text>
                  )}
                  {activeJobs.map((o) => (
                    <View style={styles.foodCard} key={o.id}>
                      <View style={styles.foodInfo}>
                        <Text style={styles.foodName}>
                          #{String(o.id).slice(-6).toUpperCase()} · {t.inDeliveryTag}
                        </Text>
                        <Text style={styles.muted}>
                          {t.step1Pickup}{o.shops ? o.shops.name : t.theShop}
                          {o.shops && o.shops.location_text
                            ? ' — 📍 ' + o.shops.location_text
                            : ''}
                        </Text>
                        <Text style={styles.muted}>
                          {t.step2Deliver}{getDeliveryPlace(o)}
                        </Text>
                        {!!o.buyer_name && (
                          <Text style={styles.muted}>👤 {o.buyer_name}</Text>
                        )}
                        {(o.order_items || []).map((it, idx) => (
                          <Text key={idx} style={styles.muted}>
                            {it.quantity} × {it.products ? it.products.name : t.dishDefault}
                          </Text>
                        ))}
                        <Text style={styles.price}>
                          {t.youEarn}{fmtMoney(o.deliverer_share_fcfa)}
                        </Text>
                        <Text style={styles.muted}>{t.askCodeOnDropoff}</Text>
                        <TextInput
                          value={codeInputs[o.id] || ''}
                          onChangeText={(txt) =>
                            setCodeInputs((old) => ({ ...old, [o.id]: txt }))
                          }
                          keyboardType="number-pad"
                          maxLength={4}
                          placeholder={t.clientCodePh}
                          style={[styles.input, { marginTop: 8 }]}
                        />
                        <TouchableOpacity
                          style={styles.orderButton}
                          onPress={() => confirmDelivery(o)}>
                          <Text style={styles.orderText}>{t.confirmDelivery}</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  ))}
                </>
              )}

              {jobsTab === 'earnings' && (
                <>
                  <View style={styles.notice}>
                    <Text style={[styles.muted, { marginHorizontal: 0 }]}>{t.totalEarnedLabel}</Text>
                    <Text style={[styles.total, { margin: 0, marginTop: 6 }]}>
                      {fmtMoney(totalEarned)}
                    </Text>
                    <Text style={[styles.muted, { marginHorizontal: 0 }]}>
                      {t.completedDeliveriesCount(doneJobs.length)}
                    </Text>
                  </View>
                  {doneJobs.map((o) => (
                    <View style={styles.foodCard} key={o.id}>
                      <View style={styles.foodInfo}>
                        <Text style={styles.foodName}>#{String(o.id).slice(-6).toUpperCase()}</Text>
                        <Text style={styles.muted}>
                          {new Date(o.created_at).toLocaleDateString(t.locale)} ·{' '}
                          {o.shops ? o.shops.name : ''}
                        </Text>
                        <Text style={styles.price}>+ {fmtMoney(o.deliverer_share_fcfa)}</Text>
                      </View>
                    </View>
                  ))}
                </>
              )}
            </>
          )}

          <TouchableOpacity onPress={() => setScreen('home')}>
            <Text style={styles.back}>{t.backToDishes}</Text>
          </TouchableOpacity>
        </ScrollView>
      )}

      {screen === 'wallet' && canAccessWallet && (
        <Wallet
          supabase={supabase}
          user={user}
          profile={profile}
          myShop={myShop}
          isDeliverer={isDeliverer}
          lang={lang}
          colors={WALLET_COLORS}
          onBack={() => setScreen('home')}
        />
      )}

      {screen === 'profile' && !!user && (
        <ProfileScreen
          supabase={supabase}
          user={user}
          profile={profile}
          lang={lang}
          setLang={setLang}
          reloadProfile={loadProfile}
          myShop={myShop}
          reloadShop={() => setShopReload((v) => v + 1)}
          onLogout={handleLogout}
          onBack={() => setScreen('home')}
          openScreen={setScreen}
        />
      )}

      {screen === 'done' && (
        <ScrollView>
          <Text style={styles.title}>
            {payStatus === 'paid' ? t.orderPaidTitle : t.orderRecordedTitle}
          </Text>
          <Text style={styles.muted}>
            {t.numberLabel}{lastOrder ? lastOrder.id : ''}
          </Text>
          <Text style={styles.total}>
            {t.amountLabel}{lastOrder ? fmtMoney(lastOrder.total) : ''}
          </Text>

          {lastOrder && lastOrder.pickup && lastOrder.shops && lastOrder.shops.length > 0 && (
            <View style={styles.notice}>
              <Text style={[styles.muted, { marginHorizontal: 0, fontWeight: 'bold' }]}>
                {t.whereToPickup}
              </Text>
              {lastOrder.shops.map((s) => (
                <Text key={s.id} style={[styles.muted, { marginHorizontal: 0 }]}>
                  🏪 {s.name} — {s.location ? '📍 ' + s.location : t.locUnknown}
                </Text>
              ))}
            </View>
          )}

          {payStatus === 'starting' && (
            <Text style={styles.muted}>{t.startingPayment}</Text>
          )}

          {payStatus === 'waiting' && (
            <>
              <ActivityIndicator color={C.green} style={{ marginTop: 12 }} />
              <Text style={styles.muted}>
                {t.validateOnPhone}
                {payInfo && payInfo.ussd_code
                  ? t.orDial + payInfo.ussd_code + ')'
                  : ''}
                {t.autoRefreshHint}
              </Text>
            </>
          )}

          {payStatus === 'waiting' && payError !== '' && (
            <Text style={{ color: 'red', margin: 16 }}>{payError}</Text>
          )}

          {payStatus === 'paid' && (
            <Text style={[styles.muted, { color: C.green }]}>
              {t.paymentConfirmed}
            </Text>
          )}

          {payStatus === 'paid' && lastOrder && !lastOrder.pickup && lastCodes.length > 0 && (
            <View style={styles.notice}>
              <Text style={[styles.muted, { marginHorizontal: 0, fontWeight: 'bold' }]}>
                {t.handoverCodesTitle}
              </Text>
              {lastCodes.map((c) => (
                <Text key={c.id} style={[styles.muted, { marginHorizontal: 0 }]}>
                  🏪 {c.shops ? c.shops.name : t.shopDefault} : {getCode(c) || '—'}
                </Text>
              ))}
              <Text style={[styles.muted, { marginHorizontal: 0 }]}>
                {t.handoverCodesFooter}
              </Text>
            </View>
          )}

          {(payStatus === 'failed' || payStatus === 'timeout') && (
            <>
              <Text style={{ color: 'red', margin: 16 }}>
                {payError ||
                  (payStatus === 'timeout' ? t.paymentTimeout : t.paymentRefused)}
              </Text>
              <TouchableOpacity
                style={[styles.orderButton, { marginHorizontal: 16 }]}
                onPress={() => startPayment(lastOrder.id)}>
                <Text style={styles.orderText}>{t.retryPaymentBtn}</Text>
              </TouchableOpacity>
            </>
          )}

          <TouchableOpacity onPress={() => setScreen('orders')}>
            <Text style={styles.back}>{t.seeMyOrders}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setScreen('home')}>
            <Text style={styles.back}>{t.backToDishes}</Text>
          </TouchableOpacity>
        </ScrollView>
      )}

      <View style={styles.footer}>
        <TouchableOpacity onPress={() => setScreen('home')}>
          <Text style={[styles.footerText, screen === 'home' && styles.activeFooterText]}>
            {t.footerHome}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setScreen('cart')}>
          <Text style={[styles.footerText, screen === 'cart' && styles.activeFooterText]}>
            {t.footerCart}
          </Text>
        </TouchableOpacity>
        {!!user && (
          <TouchableOpacity onPress={() => setScreen('orders')}>
            <Text style={[styles.footerText, screen === 'orders' && styles.activeFooterText]}>
              {t.footerOrders}
            </Text>
          </TouchableOpacity>
        )}
        {!!user && (
          <TouchableOpacity onPress={() => setScreen('profile')}>
            <Text style={[styles.footerText, screen === 'profile' && styles.activeFooterText]}>
              {t.footerProfile}
            </Text>
          </TouchableOpacity>
        )}
        {!!myShop && (
          <TouchableOpacity onPress={() => setScreen('vendor')}>
            <Text style={[styles.footerText, screen === 'vendor' && styles.activeFooterText]}>
              {t.footerShop}
            </Text>
          </TouchableOpacity>
        )}
        {canAccessWallet && (
          <TouchableOpacity onPress={() => setScreen('wallet')}>
            <Text style={[styles.footerText, screen === 'wallet' && styles.activeFooterText]}>
              {t.footerWallet}
            </Text>
          </TouchableOpacity>
        )}
        {isDeliverer && (
          <TouchableOpacity onPress={() => setScreen('deliverer')}>
            <Text style={[styles.footerText, screen === 'deliverer' && styles.activeFooterText]}>
              {t.footerDeliveries}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  top: {
    backgroundColor: C.green,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logo: { color: C.white, fontSize: 23, fontWeight: 'bold' },
  cartIcon: { color: C.white, fontSize: 17 },
  header: {
    backgroundColor: C.green,
    padding: 20,
    paddingBottom: 28,
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
  },
  location: { color: C.white, fontSize: 13 },
  welcome: { color: C.white, fontSize: 23, fontWeight: 'bold', marginTop: 20 },
  subtitle: { color: C.white, marginTop: 6 },
  search: {
    backgroundColor: C.white,
    margin: 16,
    padding: 15,
    borderRadius: 12,
    fontSize: 14,
  },
  input: {
    backgroundColor: C.bg,
    padding: 14,
    borderRadius: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: C.border,
    fontSize: 15,
  },
  title: {
    color: C.green,
    fontSize: 19,
    fontWeight: 'bold',
    margin: 17,
    marginBottom: 12,
  },
  choice: {
    backgroundColor: C.white,
    padding: 13,
    borderRadius: 10,
    marginHorizontal: 5,
    marginBottom: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: C.border,
  },
  activeChoice: { backgroundColor: C.green },
  choices: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: 12 },
  foodCard: {
    backgroundColor: C.white,
    borderRadius: 14,
    marginHorizontal: 16,
    marginBottom: 15,
    overflow: 'hidden',
  },
  foodImage: { width: '100%', height: 155 },
  foodInfo: { padding: 14 },
  foodName: { color: C.green, fontWeight: 'bold', fontSize: 17 },
  price: { color: '#D88913', fontWeight: 'bold', fontSize: 16, marginTop: 6 },
  muted: { color: C.gray, fontSize: 12, marginTop: 7, marginHorizontal: 16 },
  orderButton: {
    backgroundColor: C.green,
    padding: 13,
    borderRadius: 9,
    marginTop: 12,
    alignItems: 'center',
  },
  orderText: { color: C.white, fontWeight: 'bold' },
  cartItem: {
    backgroundColor: C.white,
    padding: 14,
    marginHorizontal: 16,
    marginBottom: 10,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  counter: { color: C.green, fontSize: 25, fontWeight: 'bold', padding: 5 },
  quantity: { fontSize: 17, fontWeight: 'bold', color: C.green },
  total: {
    color: C.green,
    fontSize: 19,
    fontWeight: 'bold',
    margin: 18,
    marginTop: 25,
  },
  label: { color: C.green, fontWeight: 'bold', margin: 17 },
  back: { color: C.green, padding: 20, fontWeight: 'bold' },
  notice: {
    backgroundColor: C.noticeBg,
    padding: 14,
    margin: 16,
    borderRadius: 10,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: C.white,
    padding: 15,
    borderTopWidth: 1,
    borderTopColor: C.border,
  },
  footerText: { color: C.gray, fontWeight: 'bold', fontSize: 12 },
  activeFooterText: { color: C.orange },
});