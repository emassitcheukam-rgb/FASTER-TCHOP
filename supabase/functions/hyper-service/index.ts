// ============================================================
// FASTER TCHOP - LA MIFFA
// EDGE FUNCTION : hyper-service
// Gestion des paiements Campay : DEMO / LIVE
// Version : 2026-11-22
// ============================================================

import { createClient } from 'npm:@supabase/supabase-js@2';

// ------------------------------------------------------------
// 1. CONFIGURATION SUPABASE
// ------------------------------------------------------------

const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? '';

function pickKey(newVar: string, legacyVar: string): string {
  try {
    const dict = JSON.parse(Deno.env.get(newVar) ?? '{}');

    if (dict.default) {
      return String(dict.default);
    }
  } catch {
    // Secours avec l'ancienne variable
  }

  return Deno.env.get(legacyVar) ?? '';
}

const SERVICE_KEY = pickKey(
  'SUPABASE_SECRET_KEYS',
  'SUPABASE_SERVICE_ROLE_KEY',
);

if (!SUPABASE_URL || !SERVICE_KEY) {
  throw new Error('Configuration Supabase incomplète.');
}

// ------------------------------------------------------------
// 2. CONFIGURATION CAMPAY
// ------------------------------------------------------------

const CAMPAY_USER = Deno.env.get('CAMPAY_USERNAME') ?? '';
const CAMPAY_PASS = Deno.env.get('CAMPAY_PASSWORD') ?? '';

const CAMPAY_BASE_RAW =
  (Deno.env.get('CAMPAY_BASE_URL') ?? '').trim();

const CAMPAY_SANDBOX_RAW =
  (Deno.env.get('CAMPAY_SANDBOX') ?? '').trim();

const SANDBOX_AMOUNT = 25;

function validateCampayConfig() {
  if (!CAMPAY_BASE_RAW) {
    throw new Error('CAMPAY_BASE_URL absent.');
  }

  if (
    CAMPAY_SANDBOX_RAW !== 'true' &&
    CAMPAY_SANDBOX_RAW !== 'false'
  ) {
    throw new Error('CAMPAY_SANDBOX doit être true ou false.');
  }

  let parsed: URL;

  try {
    parsed = new URL(CAMPAY_BASE_RAW);
  } catch {
    throw new Error('URL Campay invalide.');
  }

  if (
    parsed.protocol !== 'https:' ||
    parsed.username !== '' ||
    parsed.password !== '' ||
    parsed.port !== '' ||
    parsed.pathname.replace(/\/$/, '') !== '/api' ||
    parsed.search !== '' ||
    parsed.hash !== ''
  ) {
    throw new Error('URL Campay non autorisée.');
  }

  const sandbox = CAMPAY_SANDBOX_RAW === 'true';

  const expectedHost = sandbox
    ? 'demo.campay.net'
    : 'campay.net';

  if (parsed.hostname !== expectedHost) {
    throw new Error(
      'Incohérence entre CAMPAY_SANDBOX et CAMPAY_BASE_URL.',
    );
  }

  return {
    base: `https://${expectedHost}/api`,
    sandbox,
  };
}

const CAMPAY_CONFIG = validateCampayConfig();

const CAMPAY_BASE = CAMPAY_CONFIG.base;
const SANDBOX = CAMPAY_CONFIG.sandbox;

// ------------------------------------------------------------
// 3. CLIENT SUPABASE ADMINISTRATEUR
// ------------------------------------------------------------

const admin = createClient(
  SUPABASE_URL,
  SERVICE_KEY,
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  },
);

// ------------------------------------------------------------
// 4. CORS ET RÉPONSES JSON
// ------------------------------------------------------------

const cors = {
  'Access-Control-Allow-Origin': '*',

  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',

  'Access-Control-Allow-Methods':
    'GET, POST, OPTIONS',
};

function json(body: unknown, status = 200) {
  return new Response(
    JSON.stringify(body),
    {
      status,
      headers: {
        ...cors,
        'Content-Type': 'application/json',
      },
    },
  );
}

// ------------------------------------------------------------
// 5. UTILITAIRE RÉSEAU
// ------------------------------------------------------------

async function safeFetch(
  url: string,
  options: RequestInit = {},
): Promise<Response> {

  return await fetch(url, {
    ...options,
    signal: AbortSignal.timeout(15000),
  });
}

// ------------------------------------------------------------
// 6. AUTHENTIFICATION CAMPAY
// ------------------------------------------------------------

async function campayToken(): Promise<string> {

  if (!CAMPAY_USER || !CAMPAY_PASS) {
    throw new Error('Identifiants Campay manquants.');
  }

  const response = await safeFetch(
    `${CAMPAY_BASE}/token/`,
    {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json',
      },

      body: JSON.stringify({
        username: CAMPAY_USER,
        password: CAMPAY_PASS,
      }),
    },
  );

  const data = await response.json().catch(() => ({}));

  if (!response.ok || !data.token) {
    console.error(
      'Erreur authentification Campay:',
      response.status,
    );

    throw new Error('Impossible de s’authentifier auprès de Campay.');
  }

  return String(data.token);
}

// ------------------------------------------------------------
// 7. LANCEMENT DU PAIEMENT CAMPAY
// ------------------------------------------------------------

async function campayCollect(
  token: string,
  amount: number,
  phone: string,
  checkoutId: string,
) {

  const response = await safeFetch(
    `${CAMPAY_BASE}/collect/`,
    {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json',
        Authorization: `Token ${token}`,
      },

      body: JSON.stringify({
        amount: String(amount),
        currency: 'XAF',
        from: phone,
        description: 'Faster Tchop - commande',
        external_reference: checkoutId,
      }),
    },
  );

  const data = await response.json().catch(() => ({}));

  if (!response.ok || !data.reference) {
    console.error(
      'Erreur lancement Campay:',
      response.status,
    );

    throw new Error('Le paiement n’a pas pu être lancé.');
  }

  return data;
}

// ------------------------------------------------------------
// 8. CONSULTATION D'UNE TRANSACTION
// ------------------------------------------------------------

async function campayTransaction(
  token: string,
  reference: string,
) {

  const response = await safeFetch(
    `${CAMPAY_BASE}/transaction/${encodeURIComponent(reference)}/`,
    {
      headers: {
        Authorization: `Token ${token}`,
      },
    },
  );

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    console.error(
      'Erreur consultation Campay:',
      response.status,
    );

    throw new Error('Impossible de vérifier la transaction.');
  }

  return data;
}

// ------------------------------------------------------------
// 9. NORMALISATION DU NUMÉRO CAMEROUNAIS
// ------------------------------------------------------------

function normalizePhone(input: unknown): string | null {

  let phone = String(input ?? '')
    .replace(/[\s+()-]/g, '');

  if (/^6\d{8}$/.test(phone)) {
    phone = '237' + phone;
  }

  if (!/^2376\d{8}$/.test(phone)) {
    return null;
  }

  return phone;
}

// ------------------------------------------------------------
// 10. VÉRIFICATION DE L'ENVIRONNEMENT D'UNE COMMANDE
// ------------------------------------------------------------

function validateCheckoutEnvironment(checkout: any) {

  const environment = checkout.payment_environment;

  if (
    environment !== 'DEMO' &&
    environment !== 'LIVE'
  ) {
    throw new Error(
      'Cette commande possède un environnement de paiement non autorisé.',
    );
  }

  if (
    (environment === 'DEMO' && !SANDBOX) ||
    (environment === 'LIVE' && SANDBOX)
  ) {
    throw new Error(
      'L’environnement Campay ne correspond pas à celui de la commande.',
    );
  }
}

// ------------------------------------------------------------
// 11. MARQUER UNE COMMANDE COMME PAYÉE EN DEMO
// ------------------------------------------------------------

async function markCheckoutPaidDemo(
  checkoutId: string,
) {

  // RPC spécifique DEMO.
  // Cette fonction SQL devra être créée avant le déploiement.

  const { error } = await admin.rpc(
    'mark_checkout_paid_demo',
    {
      p_checkout: checkoutId,
    },
  );

  if (error) {
    console.error(
      'Erreur validation paiement DEMO:',
      error.message,
    );

    throw new Error(
      'Impossible de valider la commande de test.',
    );
  }
}

// ------------------------------------------------------------
// 12. RÉCONCILIATION DES PAIEMENTS
// ------------------------------------------------------------

async function reconcile(
  checkout: any,
): Promise<string> {

  if (checkout.payment_status === 'paid') {
    return 'paid';
  }

  if (!checkout.provider_reference) {
    return checkout.payment_status;
  }

  validateCheckoutEnvironment(checkout);

  const token = await campayToken();

  const transaction = await campayTransaction(
    token,
    checkout.provider_reference,
  );

  const status = String(
    transaction.status ?? '',
  ).toUpperCase();

  // ----------------------------------------------------------
  // PAIEMENT RÉUSSI
  // ----------------------------------------------------------

  if (status === 'SUCCESSFUL') {

    const receivedReference =
      transaction.external_reference;

    // En LIVE, la référence externe est obligatoire.
    if (
      checkout.payment_environment === 'LIVE' &&
      receivedReference !== checkout.id
    ) {
      console.error('Référence externe LIVE incorrecte.');

      return 'mismatch';
    }

    // Si Campay fournit une référence en DEMO,
    // elle doit également correspondre.
    if (
      receivedReference &&
      receivedReference !== checkout.id
    ) {
      console.error('Référence externe incorrecte.');

      return 'mismatch';
    }

    // Contrôle financier strict en LIVE.
    if (checkout.payment_environment === 'LIVE') {

      const receivedAmount = Number(transaction.amount);

      const expectedAmount = Number(
        checkout.grand_total_fcfa,
      );

      const requestedAmount = Number(
        checkout.provider_amount_fcfa,
      );

      if (
        !Number.isFinite(receivedAmount) ||
        receivedAmount !== expectedAmount ||
        requestedAmount !== expectedAmount
      ) {
        console.error('Montant de transaction incorrect.');

        return 'mismatch';
      }

      const { error } = await admin.rpc(
        'mark_checkout_paid',
        {
          p_checkout: checkout.id,
        },
      );

      if (error) {
        console.error('Erreur validation LIVE:', error.message);

        throw new Error('Validation du paiement impossible.');
      }

      return 'paid';
    }

    // En DEMO, aucun montant commercial ne doit
    // être inscrit dans la table payments.

    if (checkout.payment_environment === 'DEMO') {

      await markCheckoutPaidDemo(checkout.id);

      return 'paid';
    }
  }

  // ----------------------------------------------------------
  // PAIEMENT ÉCHOUÉ
  // ----------------------------------------------------------

  if (status === 'FAILED') {

    const { error } = await admin.rpc(
      'mark_checkout_failed',
      {
        p_checkout: checkout.id,
      },
    );

    if (error) {
      console.error('Erreur synchronisation échec:', error.message);

      throw new Error('Synchronisation du paiement impossible.');
    }

    return 'failed';
  }

  // ----------------------------------------------------------
  // TRANSACTION TOUJOURS EN ATTENTE
  // ----------------------------------------------------------

  return 'pending';
}

// ------------------------------------------------------------
// 13. POINT D'ENTRÉE PRINCIPAL
// ------------------------------------------------------------

Deno.serve(async (req: Request) => {

  if (req.method === 'OPTIONS') {
    return new Response('ok', {
      headers: cors,
    });
  }

  if (
    req.method !== 'GET' &&
    req.method !== 'POST'
  ) {
    return json(
      { error: 'Méthode non autorisée.' },
      405,
    );
  }

  const url = new URL(req.url);

  let body: any = {};

  if (req.method === 'POST') {

    body = await req.json().catch(() => ({}));

    if (
      !body ||
      typeof body !== 'object' ||
      Array.isArray(body)
    ) {
      return json(
        { error: 'Corps de requête invalide.' },
        400,
      );
    }
  }

  try {

    // ========================================================
    // A. WEBHOOK CAMPAY
    // ========================================================

    if (!body.action) {

      const reference =
        url.searchParams.get('reference') ??
        body.reference;

      if (
        typeof reference === 'string' &&
        reference.length > 0 &&
        reference.length < 100
      ) {

        const { data: checkout, error } = await admin
          .from('checkouts')
          .select('*')
          .eq('provider_reference', reference)
          .maybeSingle();

        if (error) {
          console.error('Erreur recherche webhook:', error.message);

          return json({ ok: false }, 500);
        }

        if (checkout) {
          await reconcile(checkout);
        }
      }

      return json({
        ok: true,
        version: '2026-11-22-secure-payment',
      });
    }

    // ========================================================
    // B. AUTHENTIFICATION UTILISATEUR
    // ========================================================

    const authorization =
      req.headers.get('Authorization') ?? '';

    const token = authorization.replace(
      /^Bearer\s+/i,
      '',
    );

    if (!token) {
      return json(
        { error: 'Authentification requise.' },
        401,
      );
    }

    const { data: userData, error: userError } =
      await admin.auth.getUser(token);

    if (
      userError ||
      !userData.user
    ) {
      return json(
        { error: 'Session invalide.' },
        401,
      );
    }

    // ========================================================
    // C. RÉCUPÉRATION DE LA COMMANDE
    // ========================================================

    const checkoutId = body.checkout_id;

    if (
      typeof checkoutId !== 'string' ||
      checkoutId.length > 100
    ) {
      return json(
        { error: 'Identifiant de commande invalide.' },
        400,
      );
    }

    const { data: checkout, error: checkoutError } =
      await admin
        .from('checkouts')
        .select('*')
        .eq('id', checkoutId)
        .eq('buyer_id', userData.user.id)
        .maybeSingle();

    if (checkoutError) {
      console.error('Erreur récupération commande:', checkoutError.message);

      return json(
        { error: 'Impossible de récupérer la commande.' },
        500,
      );
    }

    if (!checkout) {
      return json(
        { error: 'Commande introuvable.' },
        404,
      );
    }

    // ========================================================
    // D. ACTION CHECK
    // ========================================================

    if (body.action === 'check') {

      const status = await reconcile(checkout);

      return json({
        status,
      });
    }

    // ========================================================
    // E. ACTION START
    // ========================================================

    if (body.action === 'start') {

      if (checkout.payment_status === 'paid') {
        return json({
          status: 'paid',
        });
      }

      // ------------------------------------------------------
      // VALIDATION DU NUMÉRO
      // ------------------------------------------------------

      const phone = normalizePhone(body.phone);

      if (!phone) {
        return json(
          {
            error:
              'Numéro invalide. Utilise un numéro MTN ou Orange camerounais.',
          },
          400,
        );
      }

      // ------------------------------------------------------
      // PROTECTION CONTRE LES COMMANDES DÉJÀ EN COURS
      // ------------------------------------------------------

      if (
        checkout.payment_status === 'pending' &&
        checkout.provider_reference
      ) {

        const status = await reconcile(checkout);

        if (
          status === 'pending' ||
          status === 'paid' ||
          status === 'mismatch'
        ) {
          return json({
            status,
            reference: checkout.provider_reference,
          });
        }

        if (status !== 'failed') {
          return json({
            status,
          });
        }
      }

      // ------------------------------------------------------
      // VALIDATION DE L'ENVIRONNEMENT
      // ------------------------------------------------------

      let paymentEnvironment: 'DEMO' | 'LIVE';

      if (checkout.payment_environment === 'LEGACY') {

        paymentEnvironment = SANDBOX
          ? 'DEMO'
          : 'LIVE';

      } else if (
        checkout.payment_environment === 'DEMO' ||
        checkout.payment_environment === 'LIVE'
      ) {

        paymentEnvironment = checkout.payment_environment;

        validateCheckoutEnvironment(checkout);

      } else {

        return json(
          {
            error: 'Environnement de paiement invalide.',
          },
          400,
        );
      }

      // ------------------------------------------------------
      // MONTANT À ENCAISSER
      // ------------------------------------------------------

      const amount =
        paymentEnvironment === 'DEMO'
          ? SANDBOX_AMOUNT
          : Number(checkout.grand_total_fcfa);

      if (
        !Number.isInteger(amount) ||
        amount <= 0
      ) {
        return json(
          {
            error: 'Montant de commande invalide.',
          },
          400,
        );
      }

      if (
        paymentEnvironment === 'LIVE' &&
        amount < 600
      ) {
        return json(
          {
            error: 'Montant inférieur au minimum autorisé.',
          },
          400,
        );
      }

      // ------------------------------------------------------
      // RÉSERVATION ATOMIQUE DU CHECKOUT
      // ------------------------------------------------------

      const { data: claimed, error: claimError } =
        await admin
          .from('checkouts')
          .update({
            payment_status: 'pending',
            payment_environment: paymentEnvironment,
            payer_phone: phone,
            provider_reference: null,
            provider_amount_fcfa: amount,
            provider_status: 'PENDING',
          })
          .eq('id', checkout.id)
          .in('payment_status', ['unpaid', 'failed'])
          .select('id')
          .maybeSingle();

      if (claimError) {
        console.error('Erreur réservation commande:', claimError.message);

        return json(
          {
            error: 'Impossible de préparer le paiement.',
          },
          500,
        );
      }

      if (!claimed) {
        return json({
          status: 'pending',
        });
      }

      // ------------------------------------------------------
      // LANCEMENT CAMPAY
      // ------------------------------------------------------

      let collect: any;

      try {

        const campayAccessToken = await campayToken();

        collect = await campayCollect(
          campayAccessToken,
          amount,
          phone,
          checkout.id,
        );

      } catch (error) {

        console.error(
          'Erreur lancement paiement:',
          (error as Error).message,
        );

        await admin.rpc(
          'mark_checkout_failed',
          {
            p_checkout: checkout.id,
          },
        );

        return json(
          {
            error: 'Le paiement n’a pas pu être lancé. Réessaie.',
          },
          502,
        );
      }

      // ------------------------------------------------------
      // DÉTERMINATION DE L'OPÉRATEUR
      // ------------------------------------------------------

      const operator = String(
        collect.operator ?? '',
      ).toUpperCase();

      let paymentMethod = checkout.payment_method;

      if (operator.includes('MTN')) {
        paymentMethod = 'mtn_momo';
      } else if (operator.includes('ORANGE')) {
        paymentMethod = 'orange_money';
      }

      // ------------------------------------------------------
      // ENREGISTREMENT DE LA RÉFÉRENCE CAMPAY
      // ------------------------------------------------------

      const { data: saved, error: saveError } =
        await admin
          .from('checkouts')
          .update({
            provider_reference: collect.reference,
            provider_amount_fcfa: amount,
            provider_status: 'PENDING',
            payment_method: paymentMethod,
          })
          .eq('id', checkout.id)
          .eq('payment_status', 'pending')
          .select('id')
          .maybeSingle();

      if (saveError || !saved) {

        console.error(
          'Erreur enregistrement référence Campay:',
          saveError?.message ?? 'Checkout non mis à jour',
        );

        // Ne pas relancer automatiquement un second débit.
        // La transaction doit être rapprochée manuellement
        // si la référence n'a pas pu être persistée.

        return json(
          {
            error:
              'Paiement initié. Vérification nécessaire avant toute nouvelle tentative.',
          },
          500,
        );
      }

      // ------------------------------------------------------
      // SYNCHRONISATION DES COMMANDES
      // ------------------------------------------------------

      const { error: orderError } = await admin
        .from('orders')
        .update({
          payment_status: 'pending',
          payment_method: paymentMethod,
        })
        .eq('checkout_id', checkout.id);

      if (orderError) {
        console.error(
          'Erreur synchronisation commandes:',
          orderError.message,
        );
      }

      // ------------------------------------------------------
      // RÉPONSE À L'APPLICATION
      // ------------------------------------------------------

      return json({
        status: 'pending',
        reference: collect.reference,
        ussd_code: collect.ussd_code ?? null,
        operator: collect.operator ?? null,
        payment_environment: paymentEnvironment,
        amount_fcfa: amount,
      });
    }

    // ========================================================
    // F. ACTION INCONNUE
    // ========================================================

    return json(
      {
        error: 'Action inconnue.',
      },
      400,
    );

  } catch (error) {

    console.error(
      'Erreur hyper-service:',
      (error as Error).message,
    );

    return json(
      {
        error: 'Erreur serveur. Réessaie dans un instant.',
      },
      500,
    );
  }
});