/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  ScrollView,
  Modal,
  Switch,
} from 'react-native';

export const C = {
  green: '#153D32',
  greenDark: '#0D2820',
  greenSoft: '#E6EFEA',
  orange: '#F5A623',
  orangeSoft: '#FFF3DC',
  bg: '#F4F6F4',
  white: '#FFFFFF',
  ink: '#1A2420',
  muted: '#5F6E66',
  line: '#DCE4DF',
  danger: '#B83227',
  dangerSoft: '#FDECEB',
  ok: '#1E6F50',
  okSoft: '#E7F5EE',
  warn: '#9A6200',
  warnSoft: '#FFF5E0',
};

const UI_STRINGS = {
  fr: {
    cancel: 'Annuler',
    close: 'Fermer',
    yes: 'Oui',
    no: 'Non',
    ok: 'OK',
    loading: 'Chargement...',
    noData: 'Aucune donnée.',
    retry: 'Réessayer',
    back: 'Retour',
    searchPh: 'Rechercher...',
    confirmTitle: 'Confirmation',
    imagePickerMissing: "Le module de sélection d'image n'est pas disponible sur cet appareil.",
  },
  en: {
    cancel: 'Cancel',
    close: 'Close',
    yes: 'Yes',
    no: 'No',
    ok: 'OK',
    loading: 'Loading...',
    noData: 'No data.',
    retry: 'Retry',
    back: 'Back',
    searchPh: 'Search...',
    confirmTitle: 'Confirmation',
    imagePickerMissing: 'Image picker module is not available on this device.',
  },
};

let activeLang = 'fr';

export const setUiLang = (lang) => {
  activeLang = lang === 'en' ? 'en' : 'fr';
};

export const getUiLang = () => activeLang;

export const uiText = (lang) => UI_STRINGS[lang === 'en' || activeLang === 'en' ? 'en' : 'fr'];

export const money = (n, lang) => {
  const locale = (lang || activeLang) === 'en' ? 'en-US' : 'fr-FR';
  return Number(n || 0).toLocaleString(locale) + ' FCFA';
};

export const isCompact = () => Dimensions.get('window').width < 380;

export const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg },
  pad: { padding: 16 },
  row: { flexDirection: 'row', alignItems: 'center' },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap' },
  card: {
    backgroundColor: C.white,
    borderRadius: 14,
    padding: 14,
    marginHorizontal: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: C.line,
  },
  cardCompact: {
    padding: 12,
    marginHorizontal: 12,
    marginBottom: 10,
  },
  title: {
    color: C.green,
    fontSize: 20,
    fontWeight: '800',
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 10,
  },
  sectionTitle: {
    color: C.green,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
  },
  label: {
    color: C.ink,
    fontSize: 14,
    fontWeight: '700',
  },
  big: {
    color: C.green,
    fontSize: 22,
    fontWeight: '800',
    marginTop: 4,
  },
  fieldLabel: {
    color: C.green,
    fontSize: 13,
    fontWeight: '700',
    marginTop: 10,
    marginBottom: 6,
  },
  muted: {
    color: C.muted,
    fontSize: 13,
    marginTop: 4,
    lineHeight: 18,
  },
  input: {
    backgroundColor: C.bg,
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 14,
    color: C.ink,
  },
  btn: {
    backgroundColor: C.green,
    borderRadius: 10,
    paddingVertical: 13,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  btnAlt: {
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.green,
  },
  btnOrange: {
    backgroundColor: C.orange,
  },
  btnDanger: {
    backgroundColor: C.danger,
  },
  btnText: {
    color: C.white,
    fontWeight: '700',
    fontSize: 14,
  },
  btnTextAlt: {
    color: C.green,
    fontWeight: '700',
    fontSize: 14,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginVertical: 8,
  },
  chip: {
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  chipOn: {
    backgroundColor: C.green,
    borderColor: C.green,
  },
  chipText: {
    color: C.green,
    fontSize: 13,
    fontWeight: '700',
  },
  chipTextOn: {
    color: C.white,
  },
  menuItem: {
    backgroundColor: C.white,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginHorizontal: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: C.line,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  menuText: {
    color: C.green,
    fontSize: 14,
    fontWeight: '700',
  },
  back: {
    color: C.green,
    padding: 18,
    fontWeight: '700',
    fontSize: 14,
  },
  note: {
    borderRadius: 10,
    padding: 12,
    marginHorizontal: 16,
    marginVertical: 8,
    backgroundColor: C.warnSoft,
    borderWidth: 1,
    borderColor: '#F3D496',
  },
  noteError: {
    backgroundColor: C.dangerSoft,
    borderColor: '#F2B8B5',
  },
  noteOk: {
    backgroundColor: C.okSoft,
    borderColor: '#B7E1C8',
  },
  noteText: {
    color: C.warn,
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
  },
  noteTextError: {
    color: C.danger,
  },
  noteTextOk: {
    color: C.ok,
  },
  badge: {
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: C.greenSoft,
  },
  badgeText: {
    color: C.green,
    fontSize: 11,
    fontWeight: '800',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(13, 40, 32, 0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: C.white,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: C.line,
  },
});

export function Card({ children, style }) {
  const compact = isCompact();
  return (
    <View style={[s.card, compact && s.cardCompact, style]}>
      {children}
    </View>
  );
}

export function Field({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
  autoCapitalize,
  secureTextEntry,
  multiline,
  numberOfLines,
  editable = true,
  style,
  inputStyle,
  lang,
}) {
  const t = uiText(lang);
  return (
    <View style={style}>
      {!!label && <Text style={s.fieldLabel}>{label}</Text>}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder || t.searchPh}
        placeholderTextColor={C.muted}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        secureTextEntry={secureTextEntry}
        multiline={multiline}
        numberOfLines={numberOfLines}
        editable={editable}
        style={[
          s.input,
          multiline && { minHeight: 80, textAlignVertical: 'top' },
          !editable && { opacity: 0.65 },
          inputStyle,
        ]}
      />
    </View>
  );
}

export function Btn({
  label,
  onPress,
  alt = false,
  orange = false,
  danger = false,
  disabled = false,
  style,
  textStyle,
  lang,
}) {
  const t = uiText(lang);
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.8}
      style={[
        s.btn,
        alt && s.btnAlt,
        orange && s.btnOrange,
        danger && s.btnDanger,
        disabled && { opacity: 0.5 },
        style,
      ]}>
      <Text style={[s.btnText, alt && s.btnTextAlt, textStyle]}>
        {label || t.ok}
      </Text>
    </TouchableOpacity>
  );
}

export function Chip({ label, on = false, onPress, style, textStyle }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={[s.chip, on && s.chipOn, style]}>
      <Text style={[s.chipText, on && s.chipTextOn, textStyle]}>{label}</Text>
    </TouchableOpacity>
  );
}

export function Toggle({ label, hint, value = false, onChange, style }) {
  return (
    <View style={[s.between, { paddingVertical: 10, gap: 12 }, style]}>
      <View style={{ flex: 1 }}>
        <Text style={s.label}>{label}</Text>
        {!!hint && <Text style={[s.muted, { marginHorizontal: 0 }]}>{hint}</Text>}
      </View>
      <Switch
        value={!!value}
        onValueChange={onChange}
        trackColor={{ false: C.line, true: C.greenSoft }}
        thumbColor={value ? C.green : C.white}
      />
    </View>
  );
}

export function Note({ text, error = false, ok = false, style }) {
  if (!text) return null;
  return (
    <View
      style={[
        s.note,
        error && s.noteError,
        ok && s.noteOk,
        style,
      ]}>
      <Text
        style={[
          s.noteText,
          error && s.noteTextError,
          ok && s.noteTextOk,
        ]}>
        {text}
      </Text>
    </View>
  );
}

export function Badge({ label, bg, color, style }) {
  if (!label) return null;
  return (
    <View style={[s.badge, bg && { backgroundColor: bg }, style]}>
      <Text style={[s.badgeText, color && { color }]}>{label}</Text>
    </View>
  );
}

export function ConfirmModal({
  visible,
  title,
  message,
  confirmLabel,
  cancelLabel,
  danger = false,
  onConfirm,
  onCancel,
  lang,
}) {
  const t = uiText(lang);
  return (
    <Modal
      visible={!!visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}>
      <View style={s.modalBackdrop}>
        <View style={s.modalCard}>
          <Text style={s.sectionTitle}>{title || t.confirmTitle}</Text>
          {!!message && <Text style={s.muted}>{message}</Text>}
          <View style={[s.row, { gap: 10, marginTop: 14 }]}>
            <Btn
              label={cancelLabel || t.cancel}
              alt
              onPress={onCancel}
              style={{ flex: 1, marginTop: 0 }}
            />
            <Btn
              label={confirmLabel || t.confirmTitle}
              danger={danger}
              onPress={onConfirm}
              style={{ flex: 1, marginTop: 0 }}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

export function ScreenScroll({ children, style, contentContainerStyle, keyboardShouldPersistTaps = 'handled' }) {
  return (
    <ScrollView
      style={[s.screen, style]}
      contentContainerStyle={[{ paddingBottom: 28 }, contentContainerStyle]}
      keyboardShouldPersistTaps={keyboardShouldPersistTaps}>
      {children}
    </ScrollView>
  );
}

export function useRpc(supabase, fnName, params = null, immediate = true) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(!!immediate);
  const [error, setError] = useState('');

  const serializedParams = JSON.stringify(params || {});

  const reload = useCallback(async () => {
    if (!supabase || !fnName) return;
    setLoading(true);
    setError('');
    const parsed = serializedParams && serializedParams !== '{}' ? JSON.parse(serializedParams) : undefined;
    const { data: res, error: err } =
      parsed !== undefined
        ? await supabase.rpc(fnName, parsed)
        : await supabase.rpc(fnName);
    setLoading(false);
    if (err) {
      setError(err.message);
      setData(null);
    } else {
      setData(res);
    }
  }, [supabase, fnName, serializedParams]);

  useEffect(() => {
    if (immediate) {
      reload();
    }
  }, [immediate, reload]);

  return { data, loading, error, reload };
}

export function useSettings(supabase) {
  const [settings, setSettings] = useState({});

  useEffect(() => {
    let active = true;
    if (!supabase) return;
    supabase
      .rpc('get_platform_settings')
      .then(({ data }) => {
        if (!active) return;
        const map = {};
        (data || []).forEach((row) => {
          const num = Number(row.value);
          map[row.key] = Number.isFinite(num) ? num : row.value;
        });
        setSettings(map);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [supabase]);

  return settings;
}

export async function pickImage() {
  let ImagePicker = null;
  try {
    ImagePicker = require('expo-image-picker');
  } catch (_e) {
    throw new Error(uiText().imagePickerMissing);
  }
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm || !perm.granted) {
    return null;
  }
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions ? ImagePicker.MediaTypeOptions.Images : ['images'],
    allowsEditing: true,
    quality: 0.75,
  });
  if (result.canceled || !result.assets || !result.assets[0]) {
    return null;
  }
  return result.assets[0].uri;
}

export async function uploadImage(supabase, userId, folder, uri) {
  const cleanFolder = String(folder || 'uploads').replace(/[^a-zA-Z0-9_-]/g, '');
  const extMatch = String(uri || '').split('?')[0].match(/\.([a-zA-Z0-9]+)$/);
  const ext = (extMatch && extMatch[1] ? extMatch[1] : 'jpg').toLowerCase();
  const mime = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
  const filePath = `${userId}/${cleanFolder}_${Date.now()}.${ext}`;

  const response = await fetch(uri);
  const arrayBuffer = await response.arrayBuffer();
  const fileBytes = new Uint8Array(arrayBuffer);

  const { error } = await supabase.storage
    .from('public-media')
    .upload(filePath, fileBytes, {
      contentType: mime,
      upsert: true,
    });

  if (error) {
    throw error;
  }

  const { data } = supabase.storage.from('public-media').getPublicUrl(filePath);
  return data.publicUrl;
}