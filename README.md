# FASTER TCHOP

Application de commande et de livraison de repas sur campus (**IUC — Douala, Cameroun**), construite avec **React Native / Expo** côté mobile et **Supabase** (PostgreSQL, RPC, Edge Functions) côté backend.

## Architecture du dépôt

- `mobile/` : application React Native / Expo (`App.js`, `Wallet.js`, `Profil.js`, etc.).
- `supabase/functions/hyper-service/` : Edge Function gérant le déclenchement et le suivi des paiements Mobile Money (`Orange Money` et `MTN Mobile Money`).

## Fonctionnalités principales

- **Catalogue & panier** : recherche, filtrage par catégorie, calcul du devis via `calc_quote` et création de commande via `create_checkout`.
- **Paiement & suivi** : initiation et vérification du statut de paiement, codes de remise à 4 chiffres (`order_delivery_codes`) et suivi des rôles (client, boutique, livreur).
- **Portefeuille (`mobile/Wallet.js`)** : calcul du solde disponible à partir des commandes `completed` et `paid`, soumission des demandes de retrait via la RPC `request_payout` (`Orange Money` / `MTN Mobile Money`) et consultation de l'historique dans `payout_requests`.

## Lancer l'application mobile

```bash
cd mobile
npm install
npx expo start
