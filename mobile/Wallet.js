import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';

const DEFAULT_COLORS = {
  green: '#16A34A',
  dark: '#0F172A',
  muted: '#64748B',
  bg: '#F8FAFC',
  card: '#FFFFFF',
  border: '#E2E8F0',
};

const OPERATORS = [
  { id: 'Orange Money', labelFr: 'Orange Money', labelEn: 'Orange Money' },
  { id: 'MTN Mobile Money', labelFr: 'MTN Mobile Money', labelEn: 'MTN Mobile Money' },
];

function getPrefixWarning(operator, rawPhone, isEn) {
  const digits = String(rawPhone || '').replace(/\D/g, '');
  const local9 = digits.startsWith('237') && digits.length === 12 ? digits.slice(3) : digits;
  if (local9.length < 2) return '';
  const p2 = local9.slice(0, 2);
  if (operator === 'Orange Money') {
    const isOrange = p2 === '69' || (p2 === '65' && local9[2] >= '5');
    if (!isOrange) {
      return isEn
        ? 'Note: this number does not look like a typical Orange Cameroon prefix.'
        : 'Note : ce numéro ne ressemble pas à un préfixe Orange Cameroun habituel.';
    }
  }
  if (operator === 'MTN Mobile Money') {
    const isMtn = ['67', '68', '65'].includes(p2);
    if (!isMtn) {
      return isEn
        ? 'Note: this number does not look like a typical MTN Cameroon prefix.'
        : 'Note : ce numéro ne ressemble pas à un préfixe MTN Cameroun habituel.';
    }
  }
  return '';
}

export default function Wallet({
  supabase,
  user,
  profile,
  myShop,
  isDeliverer = false,
  lang = 'fr',
  colors = DEFAULT_COLORS,
  onBack,
}) {
  const isEn = lang === 'en';
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [orders, setOrders] = useState([]);
  const [payouts, setPayouts] = useState([]);
  const [operator, setOperator] = useState('Orange Money');
  const [withdrawPhone, setWithdrawPhone] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawFeedback, setWithdrawFeedback] = useState('');

  const fmt = (n) => Number(n || 0).toLocaleString(isEn ? 'en-US' : 'fr-FR') + ' FCFA';

  const loadWalletData = useCallback(async () => {
    if (!supabase || !user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setErrorMsg('');
    try {
      let ordersRes;
      if (myShop && myShop.id) {
        ordersRes = await supabase
          .from('orders')
          .select('id, status, payment_status, total_fcfa, seller_net_fcfa, deliverer_share_fcfa, fulfillment_method, deliverer_id, created_at')
          .eq('shop_id', myShop.id)
          .order('created_at', { ascending: false })
          .limit(30);
      } else if (isDeliverer) {
        ordersRes = await supabase
          .from('orders')
          .select('id, status, payment_status, total_fcfa, deliverer_share_fcfa, created_at')
          .eq('deliverer_id', user.id)
          .order('created_at', { ascending: false })
          .limit(30);
      } else {
        ordersRes = await supabase
          .from('orders')
          .select('id, status, payment_status, total_fcfa, created_at')
          .eq('buyer_id', user.id)
          .order('created_at', { ascending: false })
          .limit(30);
      }
      if (ordersRes.error) throw ordersRes.error;
      setOrders(ordersRes.data || []);

      const payoutsRes = await supabase
        .from('payout_requests')
        .select('id, actor_role, amount_fcfa, recipient_phone, status, provider_status, failure_reason, requested_at')
        .eq('user_id', user.id)
        .order('requested_at', { ascending: false })
        .limit(20);

      if (!payoutsRes.error) {
        setPayouts(payoutsRes.data || []);
      }
    } catch (e) {
      setErrorMsg(
        e && e.message
          ? e.message
          : isEn
          ? 'Unable to load wallet.'
          : 'Impossible de charger le portefeuille.'
      );
    } finally {
      setLoading(false);
    }
  }, [supabase, user, myShop, isDeliverer, isEn]);

  useEffect(() => {
    loadWalletData();
  }, [loadWalletData]);

  const completedOrders = orders.filter(
    (o) => o.status === 'completed' && o.payment_status === 'paid'
  );

  const grossEarned =
    isDeliverer && !myShop
      ? completedOrders.reduce((sum, o) => sum + Number(o.deliverer_share_fcfa || 0), 0)
      : myShop
      ? completedOrders.reduce(
          (sum, o) =>
            sum +
            Number(o.seller_net_fcfa || o.total_fcfa || 0) +
            (o.fulfillment_method === 'delivery' && !o.deliverer_id
              ? Number(o.deliverer_share_fcfa || 0)
              : 0),
          0
        )
      : completedOrders.reduce((sum, o) => sum + Number(o.total_fcfa || 0), 0);

  const reservedPayouts = payouts
    .filter((p) => ['pending', 'approved', 'paid'].includes(p.status))
    .reduce((sum, p) => sum + Number(p.amount_fcfa || 0), 0);

  const availableBalance = Math.max(grossEarned - reservedPayouts, 0);
  const prefixWarning = getPrefixWarning(operator, withdrawPhone, isEn);

  const handleWithdrawSubmit = async () => {
    setWithdrawFeedback('');
    const cleanPhone = String(withdrawPhone || '').replace(/\D/g, '');
    const amountNum = Number(String(withdrawAmount || '').replace(/\D/g, ''));

    if (cleanPhone.length < 8) {
      setWithdrawFeedback(
        isEn
          ? 'Enter a valid ' + operator + ' number.'
          : 'Saisis un numéro ' + operator + ' valide.'
      );
      return;
    }
    if (!amountNum || amountNum <= 0) {
      setWithdrawFeedback(
        isEn ? 'Enter a valid amount in FCFA.' : 'Saisis un montant valide en FCFA.'
      );
      return;
    }
    if (amountNum > availableBalance) {
      setWithdrawFeedback(
        isEn
          ? 'Amount exceeds available balance (' + fmt(availableBalance) + ').'
          : 'Le montant dépasse le solde disponible (' + fmt(availableBalance) + ').'
      );
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await supabase.rpc('request_payout', {
        p_operator: operator,
        p_phone: cleanPhone,
        p_amount: amountNum,
      });
      if (error) throw error;

      setWithdrawAmount('');
      setWithdrawFeedback(
        isEn
          ? 'Withdrawal request submitted (' + fmt(amountNum) + ' via ' + operator + ').'
          : 'Demande de retrait enregistrée (' + fmt(amountNum) + ' via ' + operator + ').'
      );
      await loadWalletData();
    } catch (e) {
      setWithdrawFeedback(
        e && e.message
          ? e.message
          : isEn
          ? 'Could not submit withdrawal request.'
          : 'Impossible d’enregistrer la demande de retrait.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const roleLabel = myShop
    ? isEn
      ? 'Shop: ' + (myShop.name || 'Partner')
      : 'Boutique : ' + (myShop.name || 'Partenaire')
    : isDeliverer
    ? isEn
      ? 'Deliverer Wallet'
      : 'Portefeuille Livreur'
    : isEn
    ? 'Account Activity'
    : 'Activité du compte';

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.bg }]}>
      <View style={styles.headerRow}>
        <Text style={[styles.title, { color: colors.dark }]}>
          {isEn ? 'Wallet' : 'Portefeuille'}
        </Text>
        <TouchableOpacity
          onPress={loadWalletData}
          style={[styles.refreshBtn, { borderColor: colors.border }]}
        >
          <Text style={[styles.refreshText, { color: colors.dark }]}>
            {isEn ? 'Refresh' : 'Actualiser'}
          </Text>
        </TouchableOpacity>
      </View>

      <Text style={[styles.subtitle, { color: colors.muted }]}>
        {roleLabel} {profile && profile.full_name ? ' - ' + profile.full_name : ''}
      </Text>

      <View
        style={[
          styles.balanceCard,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.cardLabel, { color: colors.muted }]}>
          {isEn ? 'Available balance' : 'Solde disponible'}
        </Text>
        {loading ? (
          <ActivityIndicator color={colors.green} style={{ marginVertical: 10 }} />
        ) : (
          <Text style={[styles.balanceValue, { color: colors.green }]}>
            {fmt(availableBalance)}
          </Text>
        )}
        <Text style={[styles.metaText, { color: colors.muted }]}>
          {isEn
            ? completedOrders.length + ' completed order(s) · ' + fmt(reservedPayouts) + ' in payouts'
            : completedOrders.length + ' commande(s) livrée(s) · ' + fmt(reservedPayouts) + ' en retrait'}
        </Text>
      </View>

      <View style={styles.tabsRow}>
        <TouchableOpacity
          onPress={() => setTab('overview')}
          style={[
            styles.tabBtn,
            {
              borderColor: colors.border,
              backgroundColor: tab === 'overview' ? colors.green : colors.card,
            },
          ]}
        >
          <Text
            style={[styles.tabText, { color: tab === 'overview' ? '#FFFFFF' : colors.dark }]}
          >
            {isEn ? 'Withdraw' : 'Retrait'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setTab('history')}
          style={[
            styles.tabBtn,
            {
              borderColor: colors.border,
              backgroundColor: tab === 'history' ? colors.green : colors.card,
            },
          ]}
        >
          <Text
            style={[styles.tabText, { color: tab === 'history' ? '#FFFFFF' : colors.dark }]}
          >
            {isEn ? 'History' : 'Historique'}
          </Text>
        </TouchableOpacity>
      </View>

      {errorMsg !== '' && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{errorMsg}</Text>
        </View>
      )}

      {tab === 'overview' ? (
        <View
          style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          <Text style={[styles.sectionTitle, { color: colors.dark }]}>
            {isEn ? 'Select payout operator' : "Choisir l'opérateur de retrait"}
          </Text>

          <View style={styles.operatorRow}>
            {OPERATORS.map((op) => {
              const selected = operator === op.id;
              return (
                <TouchableOpacity
                  key={op.id}
                  onPress={() => {
                    setOperator(op.id);
                    setWithdrawFeedback('');
                  }}
                  style={[
                    styles.operatorBtn,
                    {
                      borderColor: selected ? colors.green : colors.border,
                      backgroundColor: selected ? colors.green : colors.bg,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.operatorText,
                      { color: selected ? '#FFFFFF' : colors.dark },
                    ]}
                  >
                    {isEn ? op.labelEn : op.labelFr}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TextInput
            placeholder={
              isEn
                ? operator + ' number (e.g. 6XXXXXXXX)'
                : 'Numéro ' + operator + ' (ex. 6XXXXXXXX)'
            }
            placeholderTextColor={colors.muted}
            keyboardType="phone-pad"
            value={withdrawPhone}
            onChangeText={setWithdrawPhone}
            style={[styles.input, { borderColor: colors.border, color: colors.dark }]}
          />
          {prefixWarning !== '' && (
            <Text style={[styles.warnText, { color: '#B45309' }]}>{prefixWarning}</Text>
          )}
          <TextInput
            placeholder={isEn ? 'Amount in FCFA' : 'Montant en FCFA'}
            placeholderTextColor={colors.muted}
            keyboardType="numeric"
            value={withdrawAmount}
            onChangeText={setWithdrawAmount}
            style={[styles.input, { borderColor: colors.border, color: colors.dark }]}
          />
          <TouchableOpacity
            onPress={handleWithdrawSubmit}
            disabled={submitting}
            style={[
              styles.primaryBtn,
              { backgroundColor: colors.green, opacity: submitting ? 0.6 : 1 },
            ]}
          >
            <Text style={styles.primaryBtnText}>
              {submitting
                ? isEn
                  ? 'Sending...'
                  : 'Envoi...'
                : isEn
                ? 'Request ' + operator + ' payout'
                : 'Demander retrait ' + operator}
            </Text>
          </TouchableOpacity>
          {withdrawFeedback !== '' && (
            <Text style={[styles.feedbackText, { color: colors.dark }]}>
              {withdrawFeedback}
            </Text>
          )}
        </View>
      ) : (
        <View
          style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          <Text style={[styles.sectionTitle, { color: colors.dark }]}>
            {isEn ? 'Payout requests' : 'Demandes de retrait'}
          </Text>
          {payouts.length === 0 ? (
            <Text style={[styles.metaText, { color: colors.muted, marginBottom: 12 }]}>
              {isEn ? 'No payout requests yet.' : 'Aucune demande de retrait pour le moment.'}
            </Text>
          ) : (
            payouts.map((p) => (
              <View
                key={p.id}
                style={[styles.rowItem, { borderBottomColor: colors.border }]}
              >
                <View>
                  <Text style={[styles.itemTitle, { color: colors.dark }]}>
                    {(p.provider_status || 'Mobile Money')} · {p.recipient_phone}
                  </Text>
                  <Text style={[styles.metaText, { color: colors.muted }]}>
                    {p.status}{p.failure_reason ? ' — ' + p.failure_reason : ''}
                  </Text>
                </View>
                <Text style={[styles.itemAmount, { color: colors.dark }]}>
                  {fmt(p.amount_fcfa)}
                </Text>
              </View>
            ))
          )}

          <Text style={[styles.sectionTitle, { color: colors.dark, marginTop: 14 }]}>
            {isEn ? 'Recent orders' : 'Commandes récentes'}
          </Text>
          {orders.length === 0 ? (
            <Text style={[styles.metaText, { color: colors.muted }]}>
              {isEn ? 'No orders found.' : 'Aucune commande trouvée.'}
            </Text>
          ) : (
            orders.map((item) => {
              const lineAmount = isDeliverer && !myShop ? item.deliverer_share_fcfa : item.total_fcfa;
              return (
                <View
                  key={item.id}
                  style={[styles.rowItem, { borderBottomColor: colors.border }]}
                >
                  <View>
                    <Text style={[styles.itemTitle, { color: colors.dark }]}>
                      #{String(item.id).slice(0, 8)}
                    </Text>
                    <Text style={[styles.metaText, { color: colors.muted }]}>
                      {(item.status || 'pending') + ' - ' + (item.payment_status || 'unpaid')}
                    </Text>
                  </View>
                  <Text style={[styles.itemAmount, { color: colors.dark }]}>
                    {fmt(lineAmount)}
                  </Text>
                </View>
              );
            })
          )}
        </View>
      )}

      {typeof onBack === 'function' && (
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Text style={[styles.backText, { color: colors.muted }]}>
            {isEn ? 'Back' : 'Retour'}
          </Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 22, fontWeight: '700' },
  refreshBtn: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
  refreshText: { fontSize: 13, fontWeight: '600' },
  subtitle: { fontSize: 13, marginTop: 4, marginBottom: 14 },
  balanceCard: { borderWidth: 1, borderRadius: 12, padding: 16, marginBottom: 12 },
  card: { borderWidth: 1, borderRadius: 12, padding: 16, marginBottom: 12 },
  cardLabel: { fontSize: 13, fontWeight: '600' },
  balanceValue: { fontSize: 26, fontWeight: '800', marginVertical: 6 },
  metaText: { fontSize: 12 },
  tabsRow: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  tabBtn: { flex: 1, borderWidth: 1, borderRadius: 10, paddingVertical: 10, alignItems: 'center' },
  tabText: { fontSize: 14, fontWeight: '700' },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 10 },
  operatorRow: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  operatorBtn: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  operatorText: { fontSize: 12, fontWeight: '700' },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 10,
    fontSize: 14,
  },
  warnText: { fontSize: 12, marginBottom: 8 },
  primaryBtn: { borderRadius: 10, paddingVertical: 12, alignItems: 'center' },
  primaryBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  feedbackText: { fontSize: 12, marginTop: 10 },
  errorBox: { backgroundColor: '#FEE2E2', padding: 10, borderRadius: 8, marginBottom: 12 },
  errorText: { color: '#991B1B', fontSize: 13 },
  rowItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  itemTitle: { fontSize: 14, fontWeight: '700' },
  itemAmount: { fontSize: 14, fontWeight: '700' },
  backBtn: { paddingVertical: 14, alignItems: 'center', marginBottom: 24 },
  backText: { fontSize: 14, fontWeight: '600' },
});