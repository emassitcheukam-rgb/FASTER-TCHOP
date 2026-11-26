/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import {
  C,
  s,
  money,
  setUiLang,
  Card,
  Btn,
  Chip,
  Note,
  Field,
  Toggle,
  pickImage,
  uploadImage,
  useRpc,
  useSettings,
} from './Ui';
import { AdminSection } from './Admin';
import { APP_TEXT } from './i18n';

const DEFAULT_PAYMENT_FUNCTION = 'hyper-service';

const FALLBACK_PROFILE = {
  fr: {
    roles: {
      student: 'Client / Étudiant',
      vendor: 'Vendeur',
      deliverer: 'Livreur',
      university_admin: 'Administrateur universitaire',
      national_admin: 'Administrateur national',
    },
    menus: {
      student: [
        ['identity', '👤 Mes informations'],
        ['campus', '🎓 Université et campus'],
        ['addresses', '📍 Adresses de livraison'],
        ['prefs', '⚙️ Préférences'],
        ['privacy', '🔒 Confidentialité'],
        ['deliverer_apply', '🛵 Devenir livreur'],
        ['security', '🔑 Sécurité'],
        ['terms', "📄 Conditions d'utilisation"],
        ['support', '💬 Assistance'],
      ],
      vendor: [
        ['identity', '👤 Informations personnelles'],
        ['shop', '🏪 Informations de la boutique'],
        ['products', '🍽 Catalogue et disponibilité'],
        ['orderprefs', '🧾 Traitement des commandes'],
        ['payments', '💳 Paiements'],
        ['revenue', '💰 Revenus'],
        ['notifs', '🔔 Notifications'],
        ['security', '🔑 Sécurité'],
        ['support', '💬 Assistance'],
      ],
      deliverer: [
        ['identity', '👤 Identité et téléphone'],
        ['availability', '🟢 Disponibilité'],
        ['dcampuses', '🎓 Campus et zones de livraison'],
        ['missions', '📋 Missions disponibles'],
        ['history', '🕘 Historique'],
        ['earnings', '💰 Revenus'],
        ['payments', '💳 Paiements'],
        ['notifs', '🔔 Notifications'],
        ['security', '🔑 Sécurité'],
        ['support', '💬 Assistance'],
      ],
      university_admin: [
        ['identity', '👤 Mon profil'],
        ['adm_university', '🏫 Mon université'],
        ['adm_campuses', '🎓 Campus'],
        ['adm_users', '👥 Utilisateurs'],
        ['adm_shops', '🏪 Vendeurs'],
        ['adm_deliverers', '🛵 Livreurs'],
        ['adm_orders', '📦 Commandes'],
        ['adm_stats', '📊 Statistiques'],
        ['adm_reports', '🧾 Rapports'],
        ['security', '🔑 Sécurité'],
      ],
      national_admin: [
        ['identity', '👤 Mon profil'],
        ['adm_universities', '🏫 Universités'],
        ['adm_campuses', '🎓 Campus'],
        ['adm_users', '👥 Utilisateurs'],
        ['adm_shops', '🏪 Vendeurs (autorisations)'],
        ['adm_deliverers', '🛵 Livreurs (réseau)'],
        ['adm_transactions', '💳 Transactions'],
        ['adm_finance', '⚖️ Commissions, frais et livraison'],
        ['adm_admins', "🛡 Rôles d'administration"],
        ['adm_stats', '📊 Statistiques'],
        ['adm_reports', '🧾 Rapports'],
        ['adm_support', "💬 Messages d'assistance"],
        ['security', '🔑 Sécurité'],
      ],
    },
    categories: ['Riz', 'Grillades', 'Snacks', 'Boissons', 'Autres'],
    saved: 'Enregistré.',
    backProfile: '← Retour au profil',
    backDishes: '← Retour aux plats',
    logout: '🚪 Se déconnecter',
    pendingDeliverer: 'candidature livreur en cours',
    changePhoto: '📷 Changer la photo',
    uploading: 'Envoi...',
    uploadFail: "Échec de l'envoi de la photo.",
    fullName: 'Nom et prénom',
    phone: 'Numéro de téléphone',
    nameRequired: 'Le nom est obligatoire.',
    phoneInvalid: 'Numéro invalide (ex : 677123456).',
    save: 'Enregistrer',
    email: 'Adresse e-mail',
    changeEmail: "Changer l'adresse e-mail",
    enterNewEmail: 'Saisis une nouvelle adresse e-mail.',
    emailSent: "Un e-mail de confirmation vient d'être envoyé.",
    oldPw: 'Ancien mot de passe',
    newPw: 'Nouveau mot de passe',
    confirmPw: 'Confirmer le nouveau mot de passe',
    enterOldPw: 'Saisis ton ancien mot de passe.',
    pwMin6: 'Le nouveau mot de passe doit contenir au moins 6 caractères.',
    pwMismatch: 'La confirmation ne correspond pas au nouveau mot de passe.',
    pwSame: 'Le nouveau mot de passe doit être différent de l’ancien.',
    emailMissing: 'Adresse e-mail introuvable pour vérifier ton mot de passe.',
    verifying: 'Vérification...',
    updatePw: 'Modifier le mot de passe',
    wrongOldPw: 'Ancien mot de passe incorrect.',
    pwUpdated: 'Mot de passe modifié.',
    addDishTitle: 'Ajouter un plat au catalogue',
    dishName: 'Nom du plat',
    dishNamePh: 'Ex : Riz sauté au poulet',
    dishPrice: 'Prix (FCFA)',
    dishPricePh: 'Ex : 1500',
    categoryLabel: 'Catégorie',
    photoUrlLabel: 'Lien photo (optionnel)',
    photoUrlPh: 'https://... ou importe une photo',
    pickPhotoBtn: '📷 Choisir une photo',
    uploadingPhotoBtn: 'Envoi de la photo...',
    addingDishBtn: 'Ajout en cours...',
    addDishBtn: 'Ajouter au catalogue',
    shopMissing: 'Boutique introuvable.',
    dishNameRequired: 'Saisis le nom du plat ou de l’article.',
    dishPriceInvalid: 'Saisis un prix valide en FCFA.',
    dishAdded: 'Plat ajouté au catalogue.',
    photoAdded: 'Photo ajoutée au nouveau plat.',
    noProducts: 'Aucun produit dans ta boutique pour le moment.',
    language: 'Langue de l’application',
    langHint: 'Choisis entre Français et Anglais (English).',
    notifOrders: 'Alertes sur mes commandes',
    notifOrdersHint: 'Préférence enregistrée ; les notifications push arriveront avec la prochaine version.',
    notifPromos: 'Offres et nouveautés',
    defaultFulfillment: 'Mode de réception par défaut',
    pickup: 'Retrait',
    delivery: 'Livraison',
    supportMissingFields: 'Renseigne le sujet et le message.',
    supportSent: "Message envoyé. L'équipe FASTER TCHOP te répondra.",
    supportSubjectLabel: 'Sujet',
    supportMessageLabel: 'Message',
    supportSendBtn: 'Envoyer',
    universityDefault: 'Université',
    campusLocked: "Ton campus est verrouillé. Pour le changer, contacte l'assistance.",
    chooseCampusTitle: 'Choisis ton campus',
    chooseCampusWarn: "Attention : ce choix est définitif. Seule l'administration pourra le modifier ensuite.",
    noCampusConfigured: "Aucun campus n'est encore configuré par l'administration.",
    confirmCampusBtn: 'Confirmer mon campus',
    enterDeliveryPlace: 'Renseigne le lieu de livraison.',
    deliveryPlaceLabel: 'Lieu de livraison',
    deliveryPlacePh: 'Bâtiment B, salle 12',
    addAddressBtn: "Ajouter l'adresse",
    defaultTag: '· par défaut',
    setDefaultChip: 'Par défaut',
    deleteChip: 'Supprimer',
    marketingOptIn: 'Recevoir des communications commerciales',
    accountDeletionTitle: 'Suppression du compte',
    accountDeletionSubject: 'Suppression de mon compte',
    delivererPendingMsg: "⏳ Ta candidature est en cours d'examen.",
    delivererSuspendedMsg: "⛔ Ton compte livreur est suspendu. Contacte l'assistance.",
    delivererApplyIntro:
      'Un livreur gagne 60 % des frais de livraison. Ta candidature doit être approuvée par FASTER TCHOP, qui te rattache ensuite à un ou plusieurs campus.',
    delivererApplyBtn: 'Déposer ma candidature',
    terms: [
      '1. FASTER TCHOP met en relation des étudiants, des boutiques et des livreurs sur un campus.',
      '2. Les prix sont fixés par les boutiques. Les frais de service et de livraison sont calculés par la plateforme.',
      "3. Le code à 4 chiffres de livraison ne doit être donné qu'à la réception de la commande.",
      '4. Un compte est personnel. Les rôles vendeur, livreur et administrateur sont attribués uniquement par FASTER TCHOP.',
      "5. FASTER TCHOP peut suspendre un compte en cas d'abus.",
      '(Texte provisoire : remplace-le par tes conditions générales officielles.)',
    ],
    shopNameRequired: 'Le nom commercial est obligatoire.',
    shopHoursInvalid: 'Horaires au format HH:MM (ex : 08:00).',
    shopCommercialName: 'Nom commercial',
    shopDescription: 'Description',
    shopBusinessPhone: 'Téléphone professionnel',
    shopPickupLocation: 'Localisation (où le client retire)',
    shopOpensAt: 'Ouverture (HH:MM)',
    shopClosesAt: 'Fermeture (HH:MM)',
    shopSelfDeliver: 'Je livre moi-même sur le campus',
    shopAdminOnlyNote:
      "Le statut d'approbation, le campus et les commissions sont gérés uniquement par l'administration.",
    prepTimeInvalid: 'Entre un temps entre 1 et 240 minutes.',
    prepTimeLabel: 'Temps de préparation habituel (minutes)',
    orderStatusHint: "Les statuts de commande (accepter, préparer, prête) se gèrent dans l'écran « Boutique ».",
    payoutPhoneTitle: 'Numéro Mobile Money de versement',
    notProvided: 'Non renseigné',
    payoutSupportNote: "Pour le modifier, contacte l'assistance : ce numéro protège tes versements.",
    vendorCommissionPrefix: 'Commission FASTER TCHOP : ',
    vendorCommissionSuffix: ' sur les ventes.',
    delivererSharePrefix: 'Tu reçois ',
    delivererShareMid: ' des frais de livraison ; FASTER TCHOP en garde ',
    delivererShareSuffix: '.',
    revEarnedLabel: 'Déjà acquis (commandes terminées)',
    revInProgressLabel: 'En cours',
    revCompletedSuffix: 'commande(s) terminée(s) · 200 dernières commandes payées',
    notifPrefsNote: 'Préférences enregistrées ; les notifications push seront activées dans une prochaine version.',
    notifNewOrder: 'Nouvelle commande payée',
    notifCancelledOrder: 'Commande annulée',
    notifNewJob: 'Nouvelle livraison disponible',
    notifActiveJob: 'Rappel de livraison en cours',
    availNotApproved: "Ton compte livreur n'est pas encore approuvé : tu ne peux pas passer en ligne.",
    availOnline: '🟢 Tu es en ligne',
    availOffline: '⚪ Tu es hors ligne',
    availHint: 'Seuls les livreurs en ligne voient les livraisons disponibles.',
    delivererCampusesNote:
      "Ces campus sont attribués par l'administration. Ils définissent aussi tes zones d'intervention.",
    noDelivererCampuses: 'Aucun campus attribué pour le moment.',
    totalEarned100: 'Total gagné (100 dernières livraisons)',
    rulePrefix: 'Règle : ',
    ruleMid: ' % des frais de livraison pour toi, ',
    ruleSuffix: ' % pour FASTER TCHOP.',
    noCompletedDeliveries: 'Aucune livraison terminée pour le moment.',
    dateLocale: 'fr-FR',
  },
  en: {
    roles: {
      student: 'Customer / Student',
      vendor: 'Vendor',
      deliverer: 'Deliverer',
      university_admin: 'University Admin',
      national_admin: 'National Admin',
    },
    menus: {
      student: [
        ['identity', '👤 My information'],
        ['campus', '🎓 University & campus'],
        ['addresses', '📍 Delivery addresses'],
        ['prefs', '⚙️ Preferences'],
        ['privacy', '🔒 Privacy'],
        ['deliverer_apply', '🛵 Become a deliverer'],
        ['security', '🔑 Security'],
        ['terms', '📄 Terms of use'],
        ['support', '💬 Support'],
      ],
      vendor: [
        ['identity', '👤 Personal information'],
        ['shop', '🏪 Shop information'],
        ['products', '🍽 Catalog & availability'],
        ['orderprefs', '🧾 Order handling'],
        ['payments', '💳 Payouts'],
        ['revenue', '💰 Revenue'],
        ['notifs', '🔔 Notifications'],
        ['security', '🔑 Security'],
        ['support', '💬 Support'],
      ],
      deliverer: [
        ['identity', '👤 Identity & phone'],
        ['availability', '🟢 Availability'],
        ['dcampuses', '🎓 Campuses & delivery zones'],
        ['missions', '📋 Available deliveries'],
        ['history', '🕘 History'],
        ['earnings', '💰 Earnings'],
        ['payments', '💳 Payouts'],
        ['notifs', '🔔 Notifications'],
        ['security', '🔑 Security'],
        ['support', '💬 Support'],
      ],
      university_admin: [
        ['identity', '👤 My profile'],
        ['adm_university', '🏫 My university'],
        ['adm_campuses', '🎓 Campuses'],
        ['adm_users', '👥 Users'],
        ['adm_shops', '🏪 Vendors'],
        ['adm_deliverers', '🛵 Deliverers'],
        ['adm_orders', '📦 Orders'],
        ['adm_stats', '📊 Statistics'],
        ['adm_reports', '🧾 Reports'],
        ['security', '🔑 Security'],
      ],
      national_admin: [
        ['identity', '👤 My profile'],
        ['adm_universities', '🏫 Universities'],
        ['adm_campuses', '🎓 Campus'],
        ['adm_users', '👥 Users'],
        ['adm_shops', '🏪 Vendors (approvals)'],
        ['adm_deliverers', '🛵 Deliverers (network)'],
        ['adm_transactions', '💳 Transactions'],
        ['adm_finance', '⚖️ Commissions, fees & delivery'],
        ['adm_admins', '🛡 Admin roles'],
        ['adm_stats', '📊 Statistics'],
        ['adm_reports', '🧾 Reports'],
        ['adm_support', '💬 Support messages'],
        ['security', '🔑 Security'],
      ],
    },
    categories: ['Rice', 'Grills', 'Snacks', 'Drinks', 'Other'],
    saved: 'Saved.',
    backProfile: '← Back to profile',
    backDishes: '← Back to dishes',
    logout: '🚪 Sign out',
    pendingDeliverer: 'deliverer application pending',
    changePhoto: '📷 Change photo',
    uploading: 'Uploading...',
    uploadFail: 'Failed to upload photo.',
    fullName: 'Full name',
    phone: 'Phone number',
    nameRequired: 'Name is required.',
    phoneInvalid: 'Invalid number (e.g. 677123456).',
    save: 'Save',
    email: 'Email address',
    changeEmail: 'Change email address',
    enterNewEmail: 'Enter a new email address.',
    emailSent: 'A confirmation email has been sent.',
    oldPw: 'Current password',
    newPw: 'New password',
    confirmPw: 'Confirm new password',
    enterOldPw: 'Enter your current password.',
    pwMin6: 'New password must be at least 6 characters.',
    pwMismatch: 'Confirmation does not match the new password.',
    pwSame: 'New password must be different from the current password.',
    emailMissing: 'Email address not found to verify your password.',
    verifying: 'Verifying...',
    updatePw: 'Update password',
    wrongOldPw: 'Incorrect current password.',
    pwUpdated: 'Password updated.',
    addDishTitle: 'Add a dish to catalog',
    dishName: 'Dish name',
    dishNamePh: 'e.g. Fried rice with chicken',
    dishPrice: 'Price (FCFA)',
    dishPricePh: 'e.g. 1500',
    categoryLabel: 'Category',
    photoUrlLabel: 'Photo URL (optional)',
    photoUrlPh: 'https://... or upload a photo',
    pickPhotoBtn: '📷 Choose a photo',
    uploadingPhotoBtn: 'Uploading photo...',
    addingDishBtn: 'Adding...',
    addDishBtn: 'Add to catalog',
    shopMissing: 'Shop not found.',
    dishNameRequired: 'Enter a dish or item name.',
    dishPriceInvalid: 'Enter a valid price in FCFA.',
    dishAdded: 'Dish added to catalog.',
    photoAdded: 'Photo attached to the new dish.',
    noProducts: 'No products in your shop yet.',
    language: 'App language',
    langHint: 'Switch between French and English.',
    notifOrders: 'Order alerts',
    notifOrdersHint: 'Preference saved; push notifications will arrive in a future update.',
    notifPromos: 'Offers & news',
    defaultFulfillment: 'Default fulfillment mode',
    pickup: 'Pickup',
    delivery: 'Delivery',
    supportMissingFields: 'Please enter both subject and message.',
    supportSent: 'Message sent. The FASTER TCHOP team will reply soon.',
    supportSubjectLabel: 'Subject',
    supportMessageLabel: 'Message',
    supportSendBtn: 'Send',
    universityDefault: 'University',
    campusLocked: 'Your campus is locked. Contact support if you need to change it.',
    chooseCampusTitle: 'Choose your campus',
    chooseCampusWarn: 'Note: this choice is final. Only an administrator can update it afterwards.',
    noCampusConfigured: 'No campus configured by administration yet.',
    confirmCampusBtn: 'Confirm my campus',
    enterDeliveryPlace: 'Enter a delivery location.',
    deliveryPlaceLabel: 'Delivery location',
    deliveryPlacePh: 'Building B, Room 12',
    addAddressBtn: 'Add address',
    defaultTag: '· default',
    setDefaultChip: 'Set default',
    deleteChip: 'Delete',
    marketingOptIn: 'Receive marketing emails and updates',
    accountDeletionTitle: 'Account deletion',
    accountDeletionSubject: 'Account deletion request',
    delivererPendingMsg: '⏳ Your deliverer application is under review.',
    delivererSuspendedMsg: '⛔ Your deliverer account is suspended. Contact support.',
    delivererApplyIntro:
      'Deliverers earn 60% of delivery fees. Your application must be approved by FASTER TCHOP, which then assigns one or more campuses.',
    delivererApplyBtn: 'Submit application',
    terms: [
      '1. FASTER TCHOP connects students, shops, and deliverers on campus.',
      '2. Item prices are set by shops. Service and delivery fees are calculated by the platform.',
      '3. Only share the 4-digit delivery code when receiving your order.',
      '4. Accounts are personal. Vendor, deliverer, and admin roles are assigned only by FASTER TCHOP.',
      '5. FASTER TCHOP may suspend an account in case of abuse.',
      '(Draft text: replace with your official terms of use.)',
    ],
    shopNameRequired: 'Shop name is required.',
    shopHoursInvalid: 'Use HH:MM format (e.g. 08:00).',
    shopCommercialName: 'Business name',
    shopDescription: 'Description',
    shopBusinessPhone: 'Business phone',
    shopPickupLocation: 'Location (pickup spot)',
    shopOpensAt: 'Opening time (HH:MM)',
    shopClosesAt: 'Closing time (HH:MM)',
    shopSelfDeliver: 'I deliver on campus myself',
    shopAdminOnlyNote: 'Approval status, campus, and commissions are managed only by administration.',
    prepTimeInvalid: 'Enter a value between 1 and 240 minutes.',
    prepTimeLabel: 'Usual preparation time (minutes)',
    orderStatusHint: 'Order statuses (accept, prepare, ready) are managed in the "Shop" screen.',
    payoutPhoneTitle: 'Mobile Money payout number',
    notProvided: 'Not provided',
    payoutSupportNote: 'Contact support to update this number: it protects your payouts.',
    vendorCommissionPrefix: 'FASTER TCHOP commission: ',
    vendorCommissionSuffix: ' on sales.',
    delivererSharePrefix: 'You receive ',
    delivererShareMid: ' of delivery fees; FASTER TCHOP keeps ',
    delivererShareSuffix: '.',
    revEarnedLabel: 'Earned (completed orders)',
    revInProgressLabel: 'In progress',
    revCompletedSuffix: 'completed order(s) · last 200 paid orders',
    notifPrefsNote: 'Preferences saved; push notifications will arrive in a future update.',
    notifNewOrder: 'New paid order',
    notifCancelledOrder: 'Cancelled order',
    notifNewJob: 'New available delivery',
    notifActiveJob: 'Active delivery reminder',
    availNotApproved: 'Your deliverer account is not approved yet: you cannot go online.',
    availOnline: '🟢 You are online',
    availOffline: '⚪ You are offline',
    availHint: 'Only online deliverers see available deliveries.',
    delivererCampusesNote:
      'These campuses are assigned by administration and define your active delivery zones.',
    noDelivererCampuses: 'No campus assigned yet.',
    totalEarned100: 'Total earned (last 100 deliveries)',
    rulePrefix: 'Rule: ',
    ruleMid: '% of delivery fees for you, ',
    ruleSuffix: '% for FASTER TCHOP.',
    noCompletedDeliveries: 'No completed deliveries yet.',
    dateLocale: 'en-GB',
  },
};

const effectiveRole = (profile, myShop) => {
  const r = profile && profile.role;
  if (r === 'national_admin' || r === 'admin') return 'national_admin';
  if (r === 'university_admin') return 'university_admin';
  if (r === 'deliverer') return 'deliverer';
  if (myShop || r === 'vendor') return 'vendor';
  return 'student';
};

const getLang = (ctx) => {
  const fromCtx = ctx && ctx.lang;
  const fromProfile = ctx && ctx.profile && ctx.profile.preferences && ctx.profile.preferences.lang;
  return fromCtx === 'en' || fromProfile === 'en' ? 'en' : 'fr';
};

const getProfileT = (ctx) => {
  const lang = getLang(ctx);
  const base = FALLBACK_PROFILE[lang] || FALLBACK_PROFILE.fr;
  const external = (APP_TEXT && APP_TEXT[lang] && APP_TEXT[lang].profile) || {};
  return {
    ...base,
    ...external,
    roles: { ...(base.roles || {}), ...(external.roles || {}) },
    menus: { ...(base.menus || {}), ...(external.menus || {}) },
  };
};

const phoneOk = (raw) => {
  const d = String(raw || '').replace(/\D/g, '');
  return /^(237)?6\d{8}$/.test(d);
};

const Wait = ({ loading, error }) => (
  <>
    {loading && <ActivityIndicator color={C.green} style={{ margin: 12 }} />}
    <Note text={error} error />
  </>
);

function usePrefs(ctx, column) {
  const { supabase, user, profile, reloadProfile } = ctx;
  const [local, setLocal] = useState((profile && profile[column]) || {});
  const [msg, setMsg] = useState('');
  const t = getProfileT(ctx);

  useEffect(() => {
    setLocal((profile && profile[column]) || {});
  }, [profile && profile[column]]);

  const set = async (key, val) => {
    const next = { ...local, [key]: val };
    setLocal(next);
    if (key === 'lang' && typeof ctx.setLang === 'function') {
      ctx.setLang(val);
    }
    const { error } = await supabase.from('profiles').update({ [column]: next }).eq('id', user.id);
    setMsg(error ? error.message : t.saved);
    if (!error) reloadProfile();
  };
  return [local, set, msg];
}

function AvatarBlock({ ctx }) {
  const { supabase, user, profile, reloadProfile } = ctx;
  const t = getProfileT(ctx);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const name = (profile && profile.full_name) || user.email || '?';

  const change = async () => {
    setMsg('');
    try {
      const uri = await pickImage();
      if (!uri) return;
      setBusy(true);
      const url = await uploadImage(supabase, user.id, 'avatar', uri);
      const { error } = await supabase.from('profiles').update({ avatar_url: url }).eq('id', user.id);
      if (error) throw error;
      await reloadProfile();
    } catch (e) {
      setMsg(e.message || t.uploadFail);
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={{ alignItems: 'center', marginVertical: 10 }}>
      {profile && profile.avatar_url ? (
        <Image source={{ uri: profile.avatar_url }} style={{ width: 90, height: 90, borderRadius: 45 }} />
      ) : (
        <View
          style={{
            width: 90,
            height: 90,
            borderRadius: 45,
            backgroundColor: C.green,
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          <Text style={{ color: C.white, fontSize: 34, fontWeight: 'bold' }}>
            {String(name).charAt(0).toUpperCase()}
          </Text>
        </View>
      )}
      <TouchableOpacity onPress={change} disabled={busy}>
        <Text style={[s.back, { padding: 8 }]}>{busy ? t.uploading : t.changePhoto}</Text>
      </TouchableOpacity>
      <Note text={msg} error />
    </View>
  );
}

function Identity({ ctx }) {
  const { supabase, user, profile, reloadProfile } = ctx;
  const t = getProfileT(ctx);
  const [fullName, setFullName] = useState((profile && profile.full_name) || '');
  const [phone, setPhone] = useState((profile && profile.phone) || '');
  const [email, setEmail] = useState(user.email || '');
  const [msg, setMsg] = useState('');
  const [msg2, setMsg2] = useState('');

  const save = async () => {
    setMsg('');
    if (!fullName.trim()) {
      setMsg(t.nameRequired);
      return;
    }
    if (phone.trim() && !phoneOk(phone)) {
      setMsg(t.phoneInvalid);
      return;
    }
    const { error } = await supabase
      .from('profiles')
      .update({ full_name: fullName.trim(), phone: phone.trim() || null })
      .eq('id', user.id);
    setMsg(error ? error.message : t.saved);
    if (!error) reloadProfile();
  };

  const saveEmail = async () => {
    setMsg2('');
    if (!email.trim() || email.trim() === user.email) {
      setMsg2(t.enterNewEmail);
      return;
    }
    const { error } = await supabase.auth.updateUser({ email: email.trim() });
    setMsg2(error ? error.message : t.emailSent);
  };

  return (
    <>
      <AvatarBlock ctx={ctx} />
      <Card>
        <Field label={t.fullName} value={fullName} onChangeText={setFullName} />
        <Field label={t.phone} value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="6XXXXXXXX" />
        <Btn label={t.save} onPress={save} />
        <Note text={msg} error={msg !== t.saved} />
      </Card>
      <Card>
        <Field label={t.email} value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
        <Btn label={t.changeEmail} alt onPress={saveEmail} />
        <Note text={msg2} error={msg2 !== t.emailSent} />
      </Card>
    </>
  );
}

function Security({ ctx }) {
  const { supabase, user } = ctx;
  const t = getProfileT(ctx);
  const [oldPw, setOldPw] = useState('');
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  const save = async () => {
    setMsg('');
    if (!oldPw) {
      setMsg(t.enterOldPw);
      return;
    }
    if (pw.length < 6) {
      setMsg(t.pwMin6);
      return;
    }
    if (pw !== pw2) {
      setMsg(t.pwMismatch);
      return;
    }
    if (oldPw === pw) {
      setMsg(t.pwSame);
      return;
    }
    if (!user || !user.email) {
      setMsg(t.emailMissing);
      return;
    }

    setSaving(true);
    const { error: verifyErr } = await supabase.auth.signInWithPassword({
      email: user.email,
      password: oldPw,
    });
    if (verifyErr) {
      setSaving(false);
      setMsg(t.wrongOldPw);
      return;
    }

    const { error: updErr } = await supabase.auth.updateUser({ password: pw });
    setSaving(false);

    if (updErr) {
      setMsg(updErr.message);
    } else {
      setOldPw('');
      setPw('');
      setPw2('');
      setMsg(t.pwUpdated);
    }
  };

  return (
    <Card>
      <Field label={t.oldPw} value={oldPw} onChangeText={setOldPw} secureTextEntry />
      <Field label={t.newPw} value={pw} onChangeText={setPw} secureTextEntry />
      <Field label={t.confirmPw} value={pw2} onChangeText={setPw2} secureTextEntry />
      <Btn label={saving ? t.verifying : t.updatePw} disabled={saving} onPress={save} />
      <Note text={msg} error={msg !== t.pwUpdated} />
    </Card>
  );
}

function Support({ ctx, presetSubject }) {
  const { supabase, user } = ctx;
  const t = getProfileT(ctx);
  const [subject, setSubject] = useState(presetSubject || '');
  const [message, setMessage] = useState('');
  const [msg, setMsg] = useState('');

  const send = async () => {
    setMsg('');
    if (!subject.trim() || !message.trim()) {
      setMsg(t.supportMissingFields);
      return;
    }
    const { error } = await supabase
      .from('support_tickets')
      .insert({ user_id: user.id, subject: subject.trim(), message: message.trim() });
    if (error) setMsg(error.message);
    else {
      setMessage('');
      setMsg(t.supportSent);
    }
  };

  return (
    <Card>
      <Field label={t.supportSubjectLabel} value={subject} onChangeText={setSubject} />
      <Field label={t.supportMessageLabel} value={message} onChangeText={setMessage} multiline style={{ minHeight: 90 }} />
      <Btn label={t.supportSendBtn} onPress={send} />
      <Note text={msg} error={!!msg && msg !== t.supportSent} />
    </Card>
  );
}

function CampusInner({ ctx }) {
  const { supabase, profile, reloadProfile } = ctx;
  const t = getProfileT(ctx);
  const [list, setList] = useState([]);
  const [msg, setMsg] = useState('');
  const [chosen, setChosen] = useState(null);

  useEffect(() => {
    supabase
      .from('campuses')
      .select('id, name, universities(name)')
      .order('name')
      .then(({ data }) => setList(data || []));
  }, [supabase]);

  const current = list.find((c) => profile && c.id === profile.campus_id);

  const confirm = async () => {
    setMsg('');
    const { error } = await supabase.rpc('set_my_campus_once', { p_campus: chosen });
    if (error) setMsg(error.message);
    else reloadProfile();
  };

  return (
    <Card>
      {profile && profile.campus_id ? (
        <>
          <Text style={s.label}>
            🏫 {current && current.universities ? current.universities.name : t.universityDefault}
          </Text>
          <Text style={s.label}>🎓 {current ? current.name : 'Campus'}</Text>
          <Note text={t.campusLocked} />
        </>
      ) : (
        <>
          <Text style={s.label}>{t.chooseCampusTitle}</Text>
          <Note text={t.chooseCampusWarn} />
          <View style={s.chips}>
            {list.map((c) => (
              <Chip
                key={c.id}
                label={(c.universities ? c.universities.name + ' · ' : '') + c.name}
                on={chosen === c.id}
                onPress={() => setChosen(c.id)}
              />
            ))}
          </View>
          {list.length === 0 && <Note text={t.noCampusConfigured} />}
          <Btn label={t.confirmCampusBtn} disabled={!chosen} onPress={confirm} />
          <Note text={msg} error />
        </>
      )}
    </Card>
  );
}

function Addresses({ ctx }) {
  const { supabase, user } = ctx;
  const t = getProfileT(ctx);
  const [list, setList] = useState([]);
  const [label, setLabel] = useState('');
  const [msg, setMsg] = useState('');

  const load = async () => {
    const { data } = await supabase
      .from('delivery_addresses')
      .select('id, label, is_default')
      .order('created_at', { ascending: false });
    setList(data || []);
  };
  useEffect(() => {
    load();
  }, []);

  const add = async () => {
    setMsg('');
    if (!label.trim()) {
      setMsg(t.enterDeliveryPlace);
      return;
    }
    const { error } = await supabase
      .from('delivery_addresses')
      .insert({ user_id: user.id, label: label.trim(), is_default: list.length === 0 });
    if (error) setMsg(error.message);
    else {
      setLabel('');
      load();
    }
  };

  const remove = async (id) => {
    await supabase.from('delivery_addresses').delete().eq('id', id);
    load();
  };

  const makeDefault = async (id) => {
    await supabase.from('delivery_addresses').update({ is_default: false }).eq('user_id', user.id);
    await supabase.from('delivery_addresses').update({ is_default: true }).eq('id', id);
    load();
  };

  return (
    <>
      <Card>
        <Field
          label={t.deliveryPlaceLabel}
          value={label}
          onChangeText={setLabel}
          placeholder={t.deliveryPlacePh}
        />
        <Btn label={t.addAddressBtn} onPress={add} />
        <Note text={msg} error />
      </Card>
      {list.map((a) => (
        <Card key={a.id}>
          <Text style={s.label}>
            {a.label} {a.is_default ? t.defaultTag : ''}
          </Text>
          <View style={s.chips}>
            {!a.is_default && <Chip label={t.setDefaultChip} onPress={() => makeDefault(a.id)} />}
            <Chip label={t.deleteChip} onPress={() => remove(a.id)} />
          </View>
        </Card>
      ))}
    </>
  );
}

function Prefs({ ctx }) {
  const [p, set, msg] = usePrefs(ctx, 'preferences');
  const lang = getLang(ctx);
  const t = getProfileT(ctx);
  const currentLang = p.lang || lang;

  return (
    <Card>
      <Text style={s.label}>{t.language}</Text>
      <Text style={s.muted}>{t.langHint}</Text>
      <View style={s.chips}>
        <Chip label="🇫🇷 Français" on={currentLang === 'fr'} onPress={() => set('lang', 'fr')} />
        <Chip label="🇬🇧 English" on={currentLang === 'en'} onPress={() => set('lang', 'en')} />
      </View>
      <Toggle label={t.notifOrders} hint={t.notifOrdersHint} value={p.notif_orders !== false} onChange={(v) => set('notif_orders', v)} />
      <Toggle label={t.notifPromos} value={!!p.notif_promos} onChange={(v) => set('notif_promos', v)} />
      <Text style={s.label}>{t.defaultFulfillment}</Text>
      <View style={s.chips}>
        <Chip label={t.pickup} on={p.default_fulfillment !== 'Livraison'} onPress={() => set('default_fulfillment', 'Retrait')} />
        <Chip label={t.delivery} on={p.default_fulfillment === 'Livraison'} onPress={() => set('default_fulfillment', 'Livraison')} />
      </View>
      <Note text={msg} error={!!msg && msg !== t.saved} />
    </Card>
  );
}

function Privacy({ ctx }) {
  const [p, set, msg] = usePrefs(ctx, 'privacy');
  const t = getProfileT(ctx);
  return (
    <>
      <Card>
        <Toggle
          label={t.marketingOptIn}
          value={!!p.marketing_opt_in}
          onChange={(v) => set('marketing_opt_in', v)}
        />
        <Note text={msg} error={!!msg && msg !== t.saved} />
      </Card>
      <Text style={s.title}>{t.accountDeletionTitle}</Text>
      <Support ctx={ctx} presetSubject={t.accountDeletionSubject} />
    </>
  );
}

function ApplyDeliverer({ ctx }) {
  const { supabase, profile, reloadProfile } = ctx;
  const t = getProfileT(ctx);
  const [msg, setMsg] = useState('');
  const status = profile && profile.deliverer_status;

  const apply = async () => {
    setMsg('');
    const { error } = await supabase.rpc('apply_as_deliverer');
    if (error) setMsg(error.message);
    else reloadProfile();
  };

  return (
    <Card>
      {status === 'pending' && <Text style={s.label}>{t.delivererPendingMsg}</Text>}
      {status === 'suspended' && <Text style={s.label}>{t.delivererSuspendedMsg}</Text>}
      {!status && (
        <>
          <Text style={s.muted}>{t.delivererApplyIntro}</Text>
          <Btn label={t.delivererApplyBtn} onPress={apply} />
        </>
      )}
      <Note text={msg} error />
    </Card>
  );
}

function Terms({ ctx }) {
  const t = getProfileT(ctx);
  const items = t.terms || [];
  return (
    <Card>
      {items.map((line, i) => (
        <Text key={i} style={[s.muted, { color: C.green, fontSize: 13 }]}>
          {line}
        </Text>
      ))}
    </Card>
  );
}

const HOUR_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

function ShopSection({ ctx }) {
  const { supabase, user, myShop, reloadShop } = ctx;
  const t = getProfileT(ctx);
  const [f, setF] = useState(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase
      .from('shops')
      .select('id, name, description, logo_url, contact_phone, location_text, opens_at, closes_at, offers_delivery, status')
      .eq('id', myShop.id)
      .single()
      .then(({ data }) => setF(data));
  }, [supabase, myShop.id]);

  if (!f) return <ActivityIndicator color={C.green} style={{ margin: 20 }} />;
  const set = (k) => (v) => setF({ ...f, [k]: v });

  const changeLogo = async () => {
    setMsg('');
    try {
      const uri = await pickImage();
      if (!uri) return;
      setBusy(true);
      const url = await uploadImage(supabase, user.id, 'logo', uri);
      setF({ ...f, logo_url: url });
    } catch (e) {
      setMsg(e.message || t.uploadFail);
    } finally {
      setBusy(false);
    }
  };

  const save = async () => {
    setMsg('');
    if (!f.name || !f.name.trim()) {
      setMsg(t.shopNameRequired);
      return;
    }
    if (!f.contact_phone || !phoneOk(f.contact_phone)) {
      setMsg(t.phoneInvalid);
      return;
    }
    if ((f.opens_at && !HOUR_RE.test(f.opens_at)) || (f.closes_at && !HOUR_RE.test(f.closes_at))) {
      setMsg(t.shopHoursInvalid);
      return;
    }
    const patch = {
      name: f.name.trim(),
      description: (f.description || '').trim() || null,
      logo_url: f.logo_url || null,
      contact_phone: f.contact_phone.trim(),
      location_text: (f.location_text || '').trim() || null,
      opens_at: f.opens_at || null,
      closes_at: f.closes_at || null,
      offers_delivery: !!f.offers_delivery,
    };
    const { error } = await supabase.from('shops').update(patch).eq('id', myShop.id);
    if (error) setMsg(error.message);
    else {
      setMsg(t.saved);
      reloadShop();
    }
  };

  return (
    <>
      <Card>
        <View style={{ alignItems: 'center', marginBottom: 10 }}>
          {f.logo_url ? (
            <Image source={{ uri: f.logo_url }} style={{ width: 90, height: 90, borderRadius: 14 }} />
          ) : (
            <View style={{ width: 90, height: 90, borderRadius: 14, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: 30 }}>🏪</Text>
            </View>
          )}
          <TouchableOpacity onPress={changeLogo} disabled={busy}>
            <Text style={[s.back, { padding: 8 }]}>{busy ? t.uploading : t.changePhoto}</Text>
          </TouchableOpacity>
        </View>
        <Field label={t.shopCommercialName} value={f.name} onChangeText={set('name')} />
        <Field label={t.shopDescription} value={f.description || ''} onChangeText={set('description')} multiline style={{ minHeight: 80 }} />
        <Field label={t.shopBusinessPhone} value={f.contact_phone || ''} onChangeText={set('contact_phone')} keyboardType="phone-pad" />
        <Field label={t.shopPickupLocation} value={f.location_text || ''} onChangeText={set('location_text')} />
        <Field label={t.shopOpensAt} value={f.opens_at || ''} onChangeText={set('opens_at')} placeholder="08:00" />
        <Field label={t.shopClosesAt} value={f.closes_at || ''} onChangeText={set('closes_at')} placeholder="20:00" />
        <Toggle label={t.shopSelfDeliver} value={f.offers_delivery} onChange={set('offers_delivery')} />
        <Btn label={t.save} onPress={save} />
        <Note text={msg} error={!!msg && msg !== t.saved} />
      </Card>
      <Note text={t.shopAdminOnlyNote} />
    </>
  );
}

function Products({ ctx }) {
  const { supabase, user, myShop } = ctx;
  const t = getProfileT(ctx);
  const r = useRpc(supabase, 'vendor_products');
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState(t.categories[0]);
  const [imageUrl, setImageUrl] = useState('');
  const [uploadingImg, setUploadingImg] = useState(false);
  const [creating, setCreating] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (!t.categories.includes(category)) {
      setCategory(t.categories[0]);
    }
  }, [t]);

  const pickPhoto = async () => {
    setMsg('');
    try {
      const uri = await pickImage();
      if (!uri) return;
      setUploadingImg(true);
      const url = await uploadImage(supabase, user.id, 'dish', uri);
      setImageUrl(url);
      setMsg(t.photoAdded);
    } catch (e) {
      setMsg(e.message || t.uploadFail);
    } finally {
      setUploadingImg(false);
    }
  };

  const addProduct = async () => {
    setMsg('');
    if (!myShop || !myShop.id) {
      setMsg(t.shopMissing);
      return;
    }
    const cleanName = name.trim();
    const numericPrice = Number(String(price || '').replace(',', '.').trim());
    if (!cleanName) {
      setMsg(t.dishNameRequired);
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setMsg(t.dishPriceInvalid);
      return;
    }

    setCreating(true);
    const { error } = await supabase.from('products').insert({
      shop_id: myShop.id,
      name: cleanName,
      category: category || t.categories[t.categories.length - 1],
      price_fcfa: Math.round(numericPrice),
      image_url: imageUrl.trim() || null,
      is_available: true,
    });
    setCreating(false);

    if (error) {
      setMsg(error.message);
      return;
    }

    setName('');
    setPrice('');
    setCategory(t.categories[0]);
    setImageUrl('');
    setMsg(t.dishAdded);
    r.reload();
  };

  const toggle = async (p, v) => {
    setMsg('');
    const { error } = await supabase.rpc('vendor_set_product_availability', { p_product: p.id, p_available: v });
    if (error) setMsg(error.message);
    else r.reload();
  };

  const isSuccess = msg === t.dishAdded || msg === t.photoAdded;

  return (
    <>
      <Card>
        <Text style={s.label}>{t.addDishTitle}</Text>
        <Field label={t.dishName} value={name} onChangeText={setName} placeholder={t.dishNamePh} />
        <Field label={t.dishPrice} value={price} onChangeText={setPrice} keyboardType="numeric" placeholder={t.dishPricePh} />
        <Text style={s.label}>{t.categoryLabel}</Text>
        <View style={s.chips}>
          {t.categories.map((cat) => (
            <Chip key={cat} label={cat} on={category === cat} onPress={() => setCategory(cat)} />
          ))}
        </View>
        <Field
          label={t.photoUrlLabel}
          value={imageUrl}
          onChangeText={setImageUrl}
          autoCapitalize="none"
          placeholder={t.photoUrlPh}
        />
        <Btn
          label={uploadingImg ? t.uploadingPhotoBtn : t.pickPhotoBtn}
          alt
          disabled={uploadingImg || creating}
          onPress={pickPhoto}
        />
        <Btn
          label={creating ? t.addingDishBtn : t.addDishBtn}
          disabled={uploadingImg || creating}
          onPress={addProduct}
        />
        <Note text={msg} error={!!msg && !isSuccess} />
      </Card>

      <Wait loading={r.loading} error={r.error} />
      {(r.data || []).map((p) => (
        <Card key={p.id}>
          <Toggle label={p.name} hint={money(p.price_fcfa) + (p.category ? ' · ' + p.category : '')} value={p.is_available} onChange={(v) => toggle(p, v)} />
        </Card>
      ))}
      {!r.loading && (r.data || []).length === 0 && <Note text={t.noProducts} />}
    </>
  );
}

function OrderPrefs({ ctx }) {
  const { supabase, myShop, reloadShop } = ctx;
  const t = getProfileT(ctx);
  const [mins, setMins] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    supabase
      .from('shops')
      .select('prep_time_min')
      .eq('id', myShop.id)
      .single()
      .then(({ data }) => setMins(data && data.prep_time_min ? String(data.prep_time_min) : ''));
  }, [supabase, myShop.id]);

  const save = async () => {
    setMsg('');
    const n = mins.trim() === '' ? null : parseInt(mins, 10);
    if (n !== null && (!Number.isFinite(n) || n < 1 || n > 240)) {
      setMsg(t.prepTimeInvalid);
      return;
    }
    const { error } = await supabase.from('shops').update({ prep_time_min: n }).eq('id', myShop.id);
    setMsg(error ? error.message : t.saved);
    if (!error) reloadShop();
  };

  return (
    <Card>
      <Field
        label={t.prepTimeLabel}
        value={mins}
        onChangeText={setMins}
        keyboardType="number-pad"
      />
      <Note text={t.orderStatusHint} />
      <Btn label={t.save} onPress={save} />
      <Note text={msg} error={!!msg && msg !== t.saved} />
    </Card>
  );
}

function Payments({ ctx, who }) {
  const { supabase, profile, myShop } = ctx;
  const t = getProfileT(ctx);
  const st = useSettings(supabase);
  const phone = who === 'vendor' ? (myShop && myShop.contact_phone) || (profile && profile.phone) : profile && profile.phone;
  return (
    <Card>
      <Text style={s.label}>{t.payoutPhoneTitle}</Text>
      <Text style={s.big}>{phone || t.notProvided}</Text>
      <Note text={t.payoutSupportNote} />
      {who === 'vendor' ? (
        <Text style={s.muted}>
          {t.vendorCommissionPrefix}
          {st.seller_commission_pct !== undefined ? st.seller_commission_pct + ' %' : '—'}
          {t.vendorCommissionSuffix}
        </Text>
      ) : (
        <Text style={s.muted}>
          {t.delivererSharePrefix}
          {st.deliverer_delivery_share_pct !== undefined ? st.deliverer_delivery_share_pct + ' %' : '—'}
          {t.delivererShareMid}
          {st.platform_delivery_share_pct !== undefined ? st.platform_delivery_share_pct + ' %' : '—'}
          {t.delivererShareSuffix}
        </Text>
      )}
    </Card>
  );
}

function VendorRevenue({ ctx }) {
  const { supabase, myShop } = ctx;
  const t = getProfileT(ctx);
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    supabase
      .from('orders')
      .select('id, status, fulfillment_method, seller_net_fcfa, deliverer_share_fcfa, deliverer_id, created_at')
      .eq('shop_id', myShop.id)
      .eq('payment_status', 'paid')
      .order('created_at', { ascending: false })
      .limit(200)
      .then(({ data, error: e }) => {
        if (e) setError(e.message);
        else setRows(data || []);
      });
  }, [supabase, myShop.id]);

  if (error) return <Note text={error} error />;
  if (!rows) return <ActivityIndicator color={C.green} style={{ margin: 20 }} />;

  const gain = (o) =>
    Number(o.seller_net_fcfa || 0) +
    (o.fulfillment_method === 'delivery' && !o.deliverer_id ? Number(o.deliverer_share_fcfa || 0) : 0);
  const done = rows.filter((o) => o.status === 'completed');
  const open = rows.filter((o) => o.status !== 'completed' && o.status !== 'cancelled');

  return (
    <>
      <Card>
        <Text style={s.muted}>{t.revEarnedLabel}</Text>
        <Text style={s.big}>{money(done.reduce((a, o) => a + gain(o), 0))}</Text>
        <Text style={s.muted}>{t.revInProgressLabel}</Text>
        <Text style={s.big}>{money(open.reduce((a, o) => a + gain(o), 0))}</Text>
        <Text style={s.muted}>
          {done.length} {t.revCompletedSuffix}
        </Text>
      </Card>
      {rows.slice(0, 20).map((o) => (
        <Card key={o.id}>
          <Text style={s.label}>#{String(o.id).slice(-6).toUpperCase()} · {o.status}</Text>
          <Text style={s.muted}>{new Date(o.created_at).toLocaleDateString(t.dateLocale)}</Text>
          <Text style={s.label}>{money(gain(o))}</Text>
        </Card>
      ))}
    </>
  );
}

function Notifs({ ctx, who }) {
  const [p, set, msg] = usePrefs(ctx, 'preferences');
  const t = getProfileT(ctx);
  return (
    <Card>
      <Note text={t.notifPrefsNote} />
      {who === 'vendor' ? (
        <>
          <Toggle label={t.notifNewOrder} value={p.notif_new_order !== false} onChange={(v) => set('notif_new_order', v)} />
          <Toggle label={t.notifCancelledOrder} value={p.notif_cancelled !== false} onChange={(v) => set('notif_cancelled', v)} />
        </>
      ) : (
        <>
          <Toggle label={t.notifNewJob} value={p.notif_new_job !== false} onChange={(v) => set('notif_new_job', v)} />
          <Toggle label={t.notifActiveJob} value={p.notif_active_job !== false} onChange={(v) => set('notif_active_job', v)} />
        </>
      )}
      <Note text={msg} error={!!msg && msg !== t.saved} />
    </Card>
  );
}

function Availability({ ctx }) {
  const { supabase, profile, reloadProfile } = ctx;
  const t = getProfileT(ctx);
  const [msg, setMsg] = useState('');
  const approved = profile && profile.role === 'deliverer' && profile.deliverer_status === 'approved';

  const change = async (v) => {
    setMsg('');
    const { error } = await supabase.rpc('set_availability', { p_online: v });
    if (error) setMsg(error.message);
    else reloadProfile();
  };

  return (
    <Card>
      {!approved && <Note text={t.availNotApproved} error />}
      <Toggle
        label={profile && profile.is_online ? t.availOnline : t.availOffline}
        hint={t.availHint}
        value={profile && profile.is_online}
        onChange={change}
      />
      <Note text={msg} error />
    </Card>
  );
}

function DelivererCampuses({ ctx }) {
  const { supabase, user } = ctx;
  const t = getProfileT(ctx);
  const [rows, setRows] = useState(null);

  useEffect(() => {
    supabase
      .from('deliverer_campuses')
      .select('campus_id, campuses(name, universities(name))')
      .eq('user_id', user.id)
      .then(({ data }) => setRows(data || []));
  }, [supabase, user.id]);

  if (!rows) return <ActivityIndicator color={C.green} style={{ margin: 20 }} />;
  return (
    <>
      <Note text={t.delivererCampusesNote} />
      {rows.map((r) => (
        <Card key={r.campus_id}>
          <Text style={s.label}>🎓 {r.campuses ? r.campuses.name : 'Campus'}</Text>
          <Text style={s.muted}>{r.campuses && r.campuses.universities ? r.campuses.universities.name : ''}</Text>
        </Card>
      ))}
      {rows.length === 0 && <Note text={t.noDelivererCampuses} />}
    </>
  );
}

function DeliveryHistory({ ctx, earnings }) {
  const { supabase, user } = ctx;
  const t = getProfileT(ctx);
  const st = useSettings(supabase);
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    supabase
      .from('orders')
      .select('id, created_at, deliverer_share_fcfa, delivery_address, shops(name)')
      .eq('deliverer_id', user.id)
      .eq('status', 'completed')
      .order('created_at', { ascending: false })
      .limit(100)
      .then(({ data, error: e }) => {
        if (e) setError(e.message);
        else setRows(data || []);
      });
  }, [supabase, user.id]);

  if (error) return <Note text={error} error />;
  if (!rows) return <ActivityIndicator color={C.green} style={{ margin: 20 }} />;

  const total = rows.reduce((a, o) => a + Number(o.deliverer_share_fcfa || 0), 0);
  return (
    <>
      {earnings && (
        <Card>
          <Text style={s.muted}>{t.totalEarned100}</Text>
          <Text style={s.big}>{money(total)}</Text>
          <Text style={s.muted}>
            {t.rulePrefix}
            {st.deliverer_delivery_share_pct !== undefined ? st.deliverer_delivery_share_pct : '—'}
            {t.ruleMid}
            {st.platform_delivery_share_pct !== undefined ? st.platform_delivery_share_pct : '—'}
            {t.ruleSuffix}
          </Text>
        </Card>
      )}
      {rows.map((o) => (
        <Card key={o.id}>
          <Text style={s.label}>#{String(o.id).slice(-6).toUpperCase()} · {o.shops ? o.shops.name : ''}</Text>
          <Text style={s.muted}>
            {new Date(o.created_at).toLocaleDateString(t.dateLocale)} · 🛵 {o.delivery_address || '—'}
          </Text>
          <Text style={s.label}>+ {money(o.deliverer_share_fcfa)}</Text>
        </Card>
      ))}
      {rows.length === 0 && <Note text={t.noCompletedDeliveries} />}
    </>
  );
}

export default function ProfileScreen(props) {
  const { user, profile, myShop, onLogout, onBack, openScreen } = props;
  const [section, setSection] = useState(null);
  const lang = getLang(props);
  setUiLang(lang);
  const t = getProfileT(props);
  const role = effectiveRole(profile, myShop);
  const ctx = {
    ...props,
    paymentFunction: props.paymentFunction || DEFAULT_PAYMENT_FUNCTION,
    lang,
  };
  const menu = (t.menus && t.menus[role]) || FALLBACK_PROFILE.fr.menus[role] || FALLBACK_PROFILE.fr.menus.student;
  const current = menu.find((m) => m[0] === section);

  const renderSection = () => {
    if (section && section.indexOf('adm_') === 0) return <AdminSection id={section} ctx={ctx} />;
    switch (section) {
      case 'identity':
        return <Identity ctx={ctx} />;
      case 'security':
        return <Security ctx={ctx} />;
      case 'support':
        return <Support ctx={ctx} />;
      case 'campus':
        return <CampusInner ctx={ctx} />;
      case 'addresses':
        return <Addresses ctx={ctx} />;
      case 'prefs':
        return <Prefs ctx={ctx} />;
      case 'privacy':
        return <Privacy ctx={ctx} />;
      case 'deliverer_apply':
        return <ApplyDeliverer ctx={ctx} />;
      case 'terms':
        return <Terms ctx={ctx} />;
      case 'shop':
        return <ShopSection ctx={ctx} />;
      case 'products':
        return <Products ctx={ctx} />;
      case 'orderprefs':
        return <OrderPrefs ctx={ctx} />;
      case 'payments':
        return <Payments ctx={ctx} who={role === 'vendor' ? 'vendor' : 'deliverer'} />;
      case 'revenue':
        return <VendorRevenue ctx={ctx} />;
      case 'notifs':
        return <Notifs ctx={ctx} who={role === 'vendor' ? 'vendor' : 'deliverer'} />;
      case 'availability':
        return <Availability ctx={ctx} />;
      case 'dcampuses':
        return <DelivererCampuses ctx={ctx} />;
      case 'history':
        return <DeliveryHistory ctx={ctx} />;
      case 'earnings':
        return <DeliveryHistory ctx={ctx} earnings />;
      default:
        return null;
    }
  };

  const open = (id) => {
    if (id === 'missions') openScreen('deliverer');
    else setSection(id);
  };

  if (section && current) {
    return (
      <ScrollView keyboardShouldPersistTaps="handled">
        <Text style={s.title}>{current[1]}</Text>
        {renderSection()}
        <TouchableOpacity onPress={() => setSection(null)}>
          <Text style={s.back}>{t.backProfile}</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  return (
    <ScrollView keyboardShouldPersistTaps="handled">
      <AvatarBlock ctx={ctx} />
      <Text style={[s.big, { textAlign: 'center' }]}>{(profile && profile.full_name) || user.email}</Text>
      <Text style={[s.muted, { textAlign: 'center', marginBottom: 14 }]}>
        {(t.roles && t.roles[role]) || role}
        {profile && profile.deliverer_status === 'pending' && role === 'student' ? ' · ' + t.pendingDeliverer : ''}
      </Text>

      {menu.map(([id, label]) => (
        <TouchableOpacity key={id} style={s.menuItem} onPress={() => open(id)}>
          <Text style={s.menuText}>{label}</Text>
          <Text style={s.menuText}>›</Text>
        </TouchableOpacity>
      ))}

      <TouchableOpacity style={[s.menuItem, { marginTop: 10 }]} onPress={onLogout}>
        <Text style={[s.menuText, { color: 'red' }]}>{t.logout}</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={onBack}>
        <Text style={s.back}>{t.backDishes}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}