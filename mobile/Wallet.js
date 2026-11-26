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
  const [errorMsg, setErrorMsg] = useState('');
  const [orders, setOrders] = useState([]);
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
      if (myShop && myShop.id) {
        const { data, error } = await supabase
          .from('orders')
          .select('id, status, payment_status, total, created_at')
          .eq('shop_id', myShop.id)
          .order('created_at', { ascending: false })
          .limit(30);
        if (error) throw error;
        setOrders(data || []);
      } else if (isDeliverer) {
        const { data, error } = await supabase
          .from('orders')
          .select('id, status, payment_status, total, deliverer_share_fcfa, created_at')
          .eq('deliverer_id', user.id)
          .order('created_at', { ascending: false })
          .limit(30);
        if (error) throw error;
        setOrders(data || []);
      } else {
        const { data, error } = await supabase
          .from('orders')
          .select('id, status, payment_status, total, created_at')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(30);
        if (error) throw error;
        setOrders(data || []);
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

  const completedOrders = orders.filter((o) => o.status === 'completed');

  const availableBalance =
    isDeliverer && !myShop
      ? completedOrders.reduce((sum, o) => sum + Number(o.deliverer_share_fcfa || 0), 0)
      : completedOrders.reduce((sum, o) => sum + Number(o.total || 0), 0);

  const handleWithdrawPreview = () => {
    setWithdrawFeedback('');
    const cleanPhone = String(withdrawPhone || '').replace(/\D/g, '');
    const amountNum = Number(String(withdrawAmount || '').replace(/\D/g, ''));
    if (cleanPhone.length < 8) {
      setWithdrawFeedback(
        isEn
          ? 'Enter a valid ' + operator + ' number.'
          : 'Saisis un numero ' + operator + ' valide.'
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
          : 'Le montant depasse le solde disponible (' + fmt(availableBalance) + ').'
      );
      return;
    }
    setWithdrawFeedback(
      isEn
        ? 'Withdrawal prepared (' +
          fmt(amountNum) +
          ' via ' +
          operator +
          ' to ' +
          cleanPhone +
          ').'
        : 'Retrait prepare (' +
          fmt(amountNum) +
          ' via ' +
          operator +
          ' vers ' +
          cleanPhone +
          ').'
    );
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
    : 'Activite du compte';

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
          {isEn ? 'Completed balance' : 'Solde (commandes livrees)'}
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
            ? completedOrders.length + ' completed order(s) out of ' + orders.length + ' loaded'
            : completedOrders.length + ' commande(s) livree(s) sur ' + orders.length + ' chargee(s)'}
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
            {isEn ? 'Select payout operator' : 'Choisir l operateur de retrait'}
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
                : 'Numero ' + operator + ' (ex. 6XXXXXXXX)'
            }
            placeholderTextColor={colors.muted}
            keyboardType="phone-pad"
            value={withdrawPhone}
            onChangeText={setWithdrawPhone}
            style={[styles.input, { borderColor: colors.border, color: colors.dark }]}
          />
          <TextInput
            placeholder={isEn ? 'Amount in FCFA' : 'Montant en FCFA'}
            placeholderTextColor={colors.muted}
            keyboardType="numeric"
            value={withdrawAmount}
            onChangeText={setWithdrawAmount}
            style={[styles.input, { borderColor: colors.border, color: colors.dark }]}
          />
          <TouchableOpacity
            onPress={handleWithdrawPreview}
            style={[styles.primaryBtn, { backgroundColor: colors.green }]}
          >
            <Text style={styles.primaryBtnText}>
              {isEn ? 'Prepare ' + operator + ' payout' : 'Preparer retrait ' + operator}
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
            {isEn ? 'Recent orders' : 'Commandes recentes'}
          </Text>
          {orders.length === 0 ? (
            <Text style={[styles.metaText, { color: colors.muted }]}>
              {isEn ? 'No orders found.' : 'Aucune commande trouvee.'}
            </Text>
          ) : (
            orders.map((item) => {
              const lineAmount = isDeliverer && !myShop ? item.deliverer_share_fcfa : item.total;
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
