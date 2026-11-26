/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { s, C, money, Card, Btn, Chip, Note, Field, useRpc } from './Ui';
import { APP_TEXT } from './i18n';

const getLang = (ctx) => {
  const fromCtx = ctx && ctx.lang;
  const fromProfile = ctx && ctx.profile && ctx.profile.preferences && ctx.profile.preferences.lang;
  return fromCtx === 'en' || fromProfile === 'en' ? 'en' : 'fr';
};

const getAdminT = (ctx) => {
  const lang = getLang(ctx);
  return (APP_TEXT[lang] && APP_TEXT[lang].admin) || APP_TEXT.fr.admin;
};

const Wait = ({ loading, error }) => (
  <>
    {loading && <ActivityIndicator color={C.green} style={{ margin: 12 }} />}
    <Note text={error} error />
  </>
);

const Line = ({ k, v }) => (
  <View style={s.row}>
    <Text style={[s.muted, { marginTop: 0, flex: 1 }]}>{k}</Text>
    <Text style={s.label}>{v}</Text>
  </View>
);

function Stats({ ctx }) {
  const t = getAdminT(ctx);
  const r = useRpc(ctx.supabase, 'admin_stats');
  const d = r.data || {};
  return (
    <>
      <Wait loading={r.loading} error={r.error} />
      {!!r.data && (
        <Card>
          <Line k={t.orders} v={d.orders} />
          <Line k={t.paidOrders} v={d.paid_orders} />
          <Line k={t.completedOrders} v={d.completed} />
          <Line k={t.paidGoods} v={money(d.goods_fcfa)} />
          <Line k={t.serviceFees} v={money(d.service_fees_fcfa)} />
          <Line k={t.deliveryFees} v={money(d.delivery_fees_fcfa)} />
          <Line k={t.users} v={d.users} />
          <Line k={t.shops} v={d.shops + ' (' + d.shops_pending + t.pendingSuffix + ')'} />
          <Line
            k={t.approvedDeliverers}
            v={d.deliverers + ' (' + d.deliverers_pending + t.pendingSuffix + ')'}
          />
        </Card>
      )}
      <Btn label={t.refresh} alt onPress={r.reload} />
    </>
  );
}

function Users({ ctx }) {
  const t = getAdminT(ctx);
  const [q, setQ] = useState('');
  const [term, setTerm] = useState('');
  const r = useRpc(ctx.supabase, 'admin_list_users', { p_search: term });
  return (
    <>
      <Card>
        <Field label={t.searchUserLabel} value={q} onChangeText={setQ} autoCapitalize="none" />
        <Btn label={t.searchBtn} onPress={() => setTerm(q.trim())} />
      </Card>
      <Wait loading={r.loading} error={r.error} />
      {(r.data || []).map((u) => (
        <Card key={u.id}>
          <Text style={s.label}>{u.full_name || t.unnamed}</Text>
          <Text style={s.muted}>✉️ {u.email}</Text>
          <Text style={s.muted}>🏷 {t.roles[u.role] || u.role}</Text>
          <Text style={s.muted}>
            {t.registeredOn}
            {u.created_at ? new Date(u.created_at).toLocaleDateString(t.locale) : '—'}
          </Text>
        </Card>
      ))}
      {!r.loading && (r.data || []).length === 0 && <Note text={t.noUsers} />}
    </>
  );
}

function Shops({ ctx }) {
  const t = getAdminT(ctx);
  const sh = useRpc(ctx.supabase, 'admin_list_shops');
  const ca = useRpc(ctx.supabase, 'admin_list_campuses');
  const [msg, setMsg] = useState('');
  const [pick, setPick] = useState(null);

  const act = async (fn, args) => {
    const { error } = await ctx.supabase.rpc(fn, args);
    if (error) {
      setMsg(error.message);
    } else {
      setMsg('');
      setPick(null);
      sh.reload();
    }
  };

  return (
    <>
      <Wait loading={sh.loading} error={sh.error || msg} />
      {(sh.data || []).map((x) => (
        <Card key={x.id}>
          <Text style={s.label}>🏪 {x.name}</Text>
          <Text style={s.muted}>
            👤 {x.owner_name || t.noShopOwner} · 📞 {x.contact_phone || t.noPhone}
          </Text>
          <Text style={s.muted}>📍 {x.location_text || t.noLocation}</Text>
          <Text style={s.muted}>
            🎓 {x.campus_name || t.noCampus} · {t.status[x.status] || x.status}
          </Text>
          <View style={s.chips}>
            {x.status !== 'approved' && (
              <Chip
                label={t.approve}
                onPress={() => act('admin_set_shop_status', { p_shop: x.id, p_status: 'approved' })}
              />
            )}
            {x.status !== 'suspended' && (
              <Chip
                label={t.suspend}
                onPress={() => act('admin_set_shop_status', { p_shop: x.id, p_status: 'suspended' })}
              />
            )}
            <Chip
              label={t.campusPick}
              on={pick === x.id}
              onPress={() => setPick(pick === x.id ? null : x.id)}
            />
          </View>
          {pick === x.id && (
            <View style={s.chips}>
              {(ca.data || []).map((c) => (
                <Chip
                  key={c.id}
                  label={c.name}
                  on={x.campus_id === c.id}
                  onPress={() => act('admin_set_shop_campus', { p_shop: x.id, p_campus: c.id })}
                />
              ))}
            </View>
          )}
        </Card>
      ))}
      {!sh.loading && (sh.data || []).length === 0 && <Note text={t.noShops} />}
    </>
  );
}

function Deliverers({ ctx }) {
  const t = getAdminT(ctx);
  const dl = useRpc(ctx.supabase, 'admin_list_deliverers');
  const ca = useRpc(ctx.supabase, 'admin_list_campuses');
  const [msg, setMsg] = useState('');
  const [pick, setPick] = useState(null);

  const act = async (fn, args) => {
    const { error } = await ctx.supabase.rpc(fn, args);
    if (error) setMsg(error.message);
    else {
      setMsg('');
      dl.reload();
    }
  };

  return (
    <>
      <Wait loading={dl.loading} error={dl.error || msg} />
      {(dl.data || []).map((x) => (
        <Card key={x.id}>
          <Text style={s.label}>🛵 {x.full_name || t.unnamed}</Text>
          <Text style={s.muted}>✉️ {x.email}</Text>
          <Text style={s.muted}>
            {t.status[x.deliverer_status] || x.deliverer_status} · {x.is_online ? t.online : t.offline}
          </Text>
          <Text style={s.muted}>🎓 {t.authorizedCampuses((x.campus_ids || []).length)}</Text>
          <View style={s.chips}>
            {x.deliverer_status !== 'approved' && (
              <Chip
                label={t.approve}
                onPress={() => act('admin_set_deliverer_status', { p_user: x.id, p_status: 'approved' })}
              />
            )}
            {x.deliverer_status !== 'suspended' && (
              <Chip
                label={t.suspend}
                onPress={() => act('admin_set_deliverer_status', { p_user: x.id, p_status: 'suspended' })}
              />
            )}
            <Chip
              label={t.campusPick}
              on={pick === x.id}
              onPress={() => setPick(pick === x.id ? null : x.id)}
            />
          </View>
          {pick === x.id && (
            <>
              <Text style={s.muted}>{t.toggleCampusHint}</Text>
              <View style={s.chips}>
                {(ca.data || []).map((c) => (
                  <Chip
                    key={c.id}
                    label={c.name}
                    on={(x.campus_ids || []).includes(c.id)}
                    onPress={() => act('admin_toggle_deliverer_campus', { p_user: x.id, p_campus: c.id })}
                  />
                ))}
              </View>
            </>
          )}
        </Card>
      ))}
      {!dl.loading && (dl.data || []).length === 0 && <Note text={t.noDeliverers} />}
    </>
  );
}

function Orders({ ctx, title }) {
  const t = getAdminT(ctx);
  const r = useRpc(ctx.supabase, 'admin_orders', { p_limit: 50 });
  return (
    <>
      <Wait loading={r.loading} error={r.error} />
      {(r.data || []).map((o) => (
        <Card key={o.id}>
          <Text style={s.label}>
            #{String(o.id).slice(-6).toUpperCase()} · {o.shop_name}
          </Text>
          <Text style={s.muted}>
            {o.status} · 💳 {o.payment_status} · {o.fulfillment_method === 'delivery' ? t.deliveryMode : t.pickupMode}
          </Text>
          <Text style={s.muted}>{new Date(o.created_at).toLocaleString(t.locale)}</Text>
          <Text style={s.label}>
            {money(o.total_fcfa)} {t.orderFeeSummary(money(o.service_fee_fcfa), money(o.delivery_fee_fcfa))}
          </Text>
        </Card>
      ))}
      {!r.loading && (r.data || []).length === 0 && (
        <Note text={t.noOrdersPrefix + (title || t.orders.toLowerCase()) + t.noOrdersSuffix} />
      )}
      <Btn label={t.refresh} alt onPress={r.reload} />
    </>
  );
}

function Reports({ ctx }) {
  const t = getAdminT(ctx);
  const [days, setDays] = useState(7);
  const r = useRpc(ctx.supabase, 'admin_report', { p_days: days });
  const rows = r.data || [];
  const tot = rows.reduce(
    (a, x) => ({ n: a.n + Number(x.orders), p: a.p + Number(x.paid_fcfa), f: a.f + Number(x.fees_fcfa) }),
    { n: 0, p: 0, f: 0 }
  );
  return (
    <>
      <View style={[s.chips, { marginHorizontal: 16 }]}>
        <Chip label={t.days7} on={days === 7} onPress={() => setDays(7)} />
        <Chip label={t.days30} on={days === 30} onPress={() => setDays(30)} />
        <Chip label={t.days90} on={days === 90} onPress={() => setDays(90)} />
      </View>
      <Wait loading={r.loading} error={r.error} />
      <Card>
        <Line k={t.orders} v={tot.n} />
        <Line k={t.collected} v={money(tot.p)} />
        <Line k={t.serviceFees} v={money(tot.f)} />
      </Card>
      {rows.map((x) => (
        <Card key={String(x.day)}>
          <Line
            k={new Date(x.day).toLocaleDateString(t.locale)}
            v={x.orders + ' · ' + money(x.paid_fcfa)}
          />
        </Card>
      ))}
    </>
  );
}

function Campuses({ ctx }) {
  const t = getAdminT(ctx);
  const ca = useRpc(ctx.supabase, 'admin_list_campuses');
  const un = useRpc(ctx.supabase, 'admin_list_universities');
  const [uni, setUni] = useState(null);
  const [name, setName] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (!uni && un.data && un.data.length > 0) setUni(un.data[0].id);
  }, [un.data, uni]);

  const add = async () => {
    setMsg('');
    if (!uni || !name.trim()) {
      setMsg(t.pickUniAndCampus);
      return;
    }
    const { error } = await ctx.supabase.rpc('admin_add_campus', {
      p_university: uni,
      p_name: name.trim(),
    });
    if (error) setMsg(error.message);
    else {
      setName('');
      ca.reload();
    }
  };

  return (
    <>
      <Card>
        <Text style={s.label}>{t.addCampusTitle}</Text>
        <View style={s.chips}>
          {(un.data || []).map((u) => (
            <Chip key={u.id} label={u.name} on={uni === u.id} onPress={() => setUni(u.id)} />
          ))}
        </View>
        <Field placeholder={t.campusNamePh} value={name} onChangeText={setName} />
        <Btn label={t.addBtn} onPress={add} />
        <Note text={msg} error />
      </Card>
      <Wait loading={ca.loading} error={ca.error} />
      {(ca.data || []).map((c) => (
        <Card key={c.id}>
          <Text style={s.label}>🎓 {c.name}</Text>
          <Text style={s.muted}>{c.university_name}</Text>
        </Card>
      ))}
    </>
  );
}

function Universities({ ctx, national }) {
  const t = getAdminT(ctx);
  const un = useRpc(ctx.supabase, 'admin_list_universities');
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [msg, setMsg] = useState('');

  const add = async () => {
    setMsg('');
    if (!name.trim()) {
      setMsg(t.enterUniName);
      return;
    }
    const { error } = await ctx.supabase.rpc('admin_add_university', {
      p_name: name.trim(),
      p_city: city.trim(),
    });
    if (error) setMsg(error.message);
    else {
      setName('');
      setCity('');
      un.reload();
    }
  };

  return (
    <>
      {national && (
        <Card>
          <Text style={s.label}>{t.addUniTitle}</Text>
          <Field placeholder={t.uniNamePh} value={name} onChangeText={setName} />
          <Field placeholder={t.cityPh} value={city} onChangeText={setCity} />
          <Btn label={t.addBtn} onPress={add} />
          <Note text={msg} error />
        </Card>
      )}
      <Wait loading={un.loading} error={un.error} />
      {(un.data || []).map((u) => (
        <Card key={u.id}>
          <Text style={s.label}>🏫 {u.name}</Text>
          <Text style={s.muted}>{u.city || '—'}</Text>
        </Card>
      ))}
    </>
  );
}

function Finance({ ctx }) {
  const t = getAdminT(ctx);
  const r = useRpc(ctx.supabase, 'get_platform_settings');
  const [vals, setVals] = useState({});
  const [msg, setMsg] = useState('');

  useEffect(() => {
    const m = {};
    (r.data || []).forEach((x) => {
      m[x.key] = String(x.value);
    });
    setVals(m);
  }, [r.data]);

  const save = async (key) => {
    setMsg('');
    const v = Number(String(vals[key]).replace(',', '.'));
    if (!Number.isFinite(v)) {
      setMsg(t.invalidValue);
      return;
    }
    const { error } = await ctx.supabase.rpc('admin_set_setting', { p_key: key, p_value: v });
    if (error) setMsg(error.message);
    else {
      setMsg(t.saved);
      r.reload();
    }
  };

  return (
    <>
      <Note text={t.financeNote} />
      <Wait loading={r.loading} error={r.error} />
      {Object.keys(t.settings).map((key) =>
        vals[key] === undefined ? null : (
          <Card key={key}>
            <Field
              label={t.settings[key][0] + (t.settings[key][1] ? ' (' + t.settings[key][1] + ')' : '')}
              value={vals[key]}
              keyboardType="numeric"
              onChangeText={(txt) => setVals({ ...vals, [key]: txt })}
            />
            <Btn label={t.saveBtn} onPress={() => save(key)} />
          </Card>
        )
      )}
      <Note text={msg} error={msg !== t.saved} />
    </>
  );
}

function Admins({ ctx }) {
  const t = getAdminT(ctx);
  const un = useRpc(ctx.supabase, 'admin_list_universities');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('university_admin');
  const [uni, setUni] = useState(null);
  const [msg, setMsg] = useState('');

  const save = async () => {
    setMsg('');
    if (!email.trim()) {
      setMsg(t.enterEmail);
      return;
    }
    const { error } = await ctx.supabase.rpc('admin_set_user_role', {
      p_email: email.trim(),
      p_role: role,
      p_university: role === 'university_admin' ? uni : null,
    });
    setMsg(error ? error.message : t.roleUpdated);
  };

  return (
    <Card>
      <Text style={s.label}>{t.assignAdminTitle}</Text>
      <Note text={t.assignAdminNote} />
      <Field
        label={t.accountEmailLabel}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />
      <View style={s.chips}>
        <Chip
          label={t.roles.university_admin}
          on={role === 'university_admin'}
          onPress={() => setRole('university_admin')}
        />
        <Chip
          label={t.roles.national_admin}
          on={role === 'national_admin'}
          onPress={() => setRole('national_admin')}
        />
        <Chip label={t.removeStudent} on={role === 'student'} onPress={() => setRole('student')} />
      </View>
      {role === 'university_admin' && (
        <>
          <Text style={s.label}>{t.universityLabel}</Text>
          <View style={s.chips}>
            {(un.data || []).map((u) => (
              <Chip key={u.id} label={u.name} on={uni === u.id} onPress={() => setUni(u.id)} />
            ))}
          </View>
        </>
      )}
      <Btn label={t.applyBtn} onPress={save} />
      <Note text={msg} error={msg !== t.roleUpdated} />
    </Card>
  );
}

function Tickets({ ctx }) {
  const t = getAdminT(ctx);
  const r = useRpc(ctx.supabase, 'admin_list_tickets');
  return (
    <>
      <Wait loading={r.loading} error={r.error} />
      {(r.data || []).map((item) => (
        <Card key={item.id}>
          <Text style={s.label}>{item.subject}</Text>
          <Text style={s.muted}>
            {item.author} · {new Date(item.created_at).toLocaleString(t.locale)}
          </Text>
          <Text style={[s.muted, { color: C.green }]}>{item.message}</Text>
        </Card>
      ))}
      {!r.loading && (r.data || []).length === 0 && <Note text={t.noTickets} />}
    </>
  );
}

export function AdminSection({ id, ctx }) {
  switch (id) {
    case 'adm_stats':
      return <Stats ctx={ctx} />;
    case 'adm_users':
      return <Users ctx={ctx} />;
    case 'adm_shops':
      return <Shops ctx={ctx} />;
    case 'adm_deliverers':
      return <Deliverers ctx={ctx} />;
    case 'adm_orders':
      return <Orders ctx={ctx} />;
    case 'adm_transactions':
      return <Orders ctx={ctx} title="transaction" />;
    case 'adm_reports':
      return <Reports ctx={ctx} />;
    case 'adm_campuses':
      return <Campuses ctx={ctx} />;
    case 'adm_universities':
      return <Universities ctx={ctx} national />;
    case 'adm_university':
      return <Universities ctx={ctx} />;
    case 'adm_finance':
      return <Finance ctx={ctx} />;
    case 'adm_admins':
      return <Admins ctx={ctx} />;
    case 'adm_support':
      return <Tickets ctx={ctx} />;
    default:
      return null;
  }
}