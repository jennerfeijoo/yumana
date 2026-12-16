-- PostgreSQL. Diseño de referencia del futuro servicio privado.
-- Sin credenciales, datos ni conexión a la tienda. Probar primero en un esquema vacío.
BEGIN;
CREATE SCHEMA yum;
SET LOCAL search_path = yum, pg_catalog;
CREATE DOMAIN cents AS bigint CHECK (VALUE >= 0);
CREATE DOMAIN currency AS char(3) CHECK (VALUE = 'USD');
CREATE TABLE products (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL,
 description text NOT NULL, approved_at timestamptz, active boolean NOT NULL DEFAULT false,
 CHECK(NOT active OR approved_at IS NOT NULL)
);
CREATE TABLE product_variants (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), product_id uuid NOT NULL REFERENCES products,
 sku text NOT NULL UNIQUE, price_cents cents NOT NULL CHECK(price_cents>0),
 currency currency NOT NULL, weight_g integer CHECK(weight_g>0), active boolean NOT NULL DEFAULT false
);
CREATE INDEX variants_product ON product_variants(product_id);
CREATE TABLE product_images (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), product_id uuid NOT NULL REFERENCES products,
 asset_key text NOT NULL, alt text NOT NULL, position smallint NOT NULL CHECK(position>=0),
 UNIQUE(product_id,position)
);
CREATE TABLE inventory (
 variant_id uuid PRIMARY KEY REFERENCES product_variants,
 on_hand integer NOT NULL CHECK(on_hand>=0), reserved integer NOT NULL DEFAULT 0,
 CHECK(reserved BETWEEN 0 AND on_hand)
);
CREATE TABLE customers (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), email_cipher bytea NOT NULL,
 email_lookup bytea NOT NULL UNIQUE, name_cipher bytea, phone_cipher bytea
);
CREATE TABLE customer_addresses (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), customer_id uuid NOT NULL REFERENCES customers ON DELETE CASCADE,
 country char(2) NOT NULL CHECK(country='EC'), province text NOT NULL, address_cipher bytea NOT NULL
);
CREATE INDEX addresses_customer ON customer_addresses(customer_id);
CREATE TABLE carts (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), customer_id uuid REFERENCES customers ON DELETE SET NULL,
 state text NOT NULL CHECK(state IN ('open','converted','expired')), expires_at timestamptz NOT NULL
);
CREATE INDEX cart_expiry ON carts(expires_at) WHERE state='open';
CREATE TABLE cart_items (
 cart_id uuid NOT NULL REFERENCES carts ON DELETE CASCADE, variant_id uuid NOT NULL REFERENCES product_variants,
 quantity integer NOT NULL CHECK(quantity>0), PRIMARY KEY(cart_id,variant_id)
);
CREATE TABLE shipping_methods (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), label text NOT NULL,
 active boolean NOT NULL DEFAULT false, currency currency NOT NULL, rule_version integer NOT NULL,
 rules jsonb NOT NULL CHECK(jsonb_typeof(rules)='object')
);
CREATE TABLE promotions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), code text NOT NULL UNIQUE, bps integer NOT NULL CHECK(bps BETWEEN 1 AND 10000),
 starts_at timestamptz NOT NULL, ends_at timestamptz NOT NULL CHECK(ends_at>starts_at)
);
CREATE TABLE orders (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), customer_id uuid REFERENCES customers ON DELETE SET NULL,
 cart_id uuid UNIQUE NOT NULL REFERENCES carts, idempotency_key uuid UNIQUE NOT NULL,
 shipping_id uuid NOT NULL REFERENCES shipping_methods, promotion_id uuid REFERENCES promotions,
 destination_cipher bytea, contact_cipher bytea, currency currency NOT NULL,
 subtotal cents NOT NULL, shipping cents NOT NULL, discount cents NOT NULL DEFAULT 0, tax cents NOT NULL DEFAULT 0, total cents NOT NULL,
 state text NOT NULL CHECK(state IN ('received','cancelled','closed')),
 fulfillment text NOT NULL CHECK(fulfillment IN ('held','preparing','ready','dispatched','stopped')),
 return_state text NOT NULL DEFAULT 'none' CHECK(return_state IN ('none','requested','authorized','received','resolved','declined')),
 CHECK(discount<=subtotal AND total=subtotal-discount+shipping+tax),UNIQUE(id,currency)
);
CREATE INDEX orders_customer ON orders(customer_id);
CREATE TABLE order_items (
 order_id uuid NOT NULL REFERENCES orders, variant_id uuid NOT NULL REFERENCES product_variants,
 sku_snapshot text NOT NULL, name_snapshot text NOT NULL, quantity integer NOT NULL CHECK(quantity>0),
 unit_price cents NOT NULL, subtotal bigint GENERATED ALWAYS AS (quantity*unit_price) STORED,
 PRIMARY KEY(order_id,variant_id)
);
CREATE TABLE payments (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), order_id uuid NOT NULL,
 provider text NOT NULL, provider_ref text NOT NULL, amount cents NOT NULL, currency currency NOT NULL,
 status text NOT NULL CHECK(status IN ('pending','authorized','captured','declined','cancelled','expired')),
 FOREIGN KEY(order_id,currency) REFERENCES orders(id,currency), UNIQUE(provider,provider_ref),UNIQUE(id,currency)
);
CREATE INDEX payments_order ON payments(order_id);
CREATE UNIQUE INDEX one_capture ON payments(order_id) WHERE status='captured';
CREATE TABLE payment_events (
 provider text NOT NULL, event_ref text NOT NULL, payment_id uuid NOT NULL REFERENCES payments,
 kind text NOT NULL, verified_at timestamptz NOT NULL, PRIMARY KEY(provider,event_ref)
);
CREATE TABLE shipments (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), order_id uuid NOT NULL REFERENCES orders,
 reference_cipher bytea, state text NOT NULL CHECK(state IN ('pending','sent','out_for_delivery','delivered','returned','cancelled'))
);
CREATE INDEX shipments_order ON shipments(order_id);
CREATE TABLE refunds (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), payment_id uuid NOT NULL,
 amount cents NOT NULL CHECK(amount>0), currency currency NOT NULL, idempotency_key uuid UNIQUE NOT NULL,
 status text NOT NULL CHECK(status IN ('requested','pending','confirmed','rejected')),
 FOREIGN KEY(payment_id,currency) REFERENCES payments(id,currency)
);
CREATE INDEX refunds_payment ON refunds(payment_id);
CREATE TABLE consents (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), subject_key bytea NOT NULL,
 purpose text NOT NULL, policy_version text NOT NULL, granted_at timestamptz NOT NULL, revoked_at timestamptz,
 CHECK(revoked_at IS NULL OR revoked_at>=granted_at)
);
CREATE INDEX consents_subject ON consents(subject_key,purpose);
CREATE TABLE newsletter_subscriptions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), email_cipher bytea NOT NULL, email_lookup bytea UNIQUE NOT NULL,
 consent_id uuid NOT NULL REFERENCES consents, status text NOT NULL CHECK(status IN ('pending','active','unsubscribed'))
);
CREATE TABLE contact_requests (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), reply_cipher bytea NOT NULL,
 topic text NOT NULL CHECK(topic IN ('product','delivery','order','privacy','other')),
 status text NOT NULL CHECK(status IN ('new','assigned','closed'))
);
CREATE TABLE reviews (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), product_id uuid NOT NULL REFERENCES products,
 consent_id uuid NOT NULL REFERENCES consents, display_name text NOT NULL, body text NOT NULL,
 rating smallint NOT NULL CHECK(rating BETWEEN 1 AND 5), verified_at timestamptz, published_at timestamptz,
 CHECK(published_at IS NULL OR verified_at IS NOT NULL)
);
CREATE INDEX reviews_product ON reviews(product_id,published_at);
CREATE TABLE audit_events (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), entity_kind text NOT NULL, entity_id uuid NOT NULL,
 action text NOT NULL, from_state text, to_state text, actor_key uuid, occurred_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX history ON audit_events(entity_kind,entity_id,occurred_at);
CREATE FUNCTION touch() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 NEW.updated_at=now();
 RETURN NEW;
END $$;
DO $$
DECLARE t text;
BEGIN
 FOR t IN SELECT tablename FROM pg_tables WHERE schemaname='yum' LOOP
 EXECUTE format('ALTER TABLE yum.%I ADD COLUMN created_at timestamptz NOT NULL DEFAULT now(), ADD COLUMN updated_at timestamptz NOT NULL DEFAULT now()',t);
 IF t NOT IN ('audit_events','payment_events') THEN
 EXECUTE format('CREATE TRIGGER touch BEFORE UPDATE ON yum.%I FOR EACH ROW EXECUTE FUNCTION yum.touch()',t);
 END IF;
 END LOOP;
END $$;
REVOKE ALL ON SCHEMA yum FROM PUBLIC;
REVOKE ALL ON ALL TABLES IN SCHEMA yum FROM PUBLIC;
COMMIT;
