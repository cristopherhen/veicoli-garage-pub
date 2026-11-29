-- 1. Role enum & user_roles
CREATE TYPE public.app_role AS ENUM ('admin', 'staff', 'user');

CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role public.app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own roles"
ON public.user_roles FOR SELECT TO authenticated
USING (user_id = (SELECT auth.uid()));

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

REVOKE EXECUTE ON FUNCTION public.has_role(UUID, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(UUID, public.app_role) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.is_staff(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role IN ('admin', 'staff')
  )
$$;

REVOKE EXECUTE ON FUNCTION public.is_staff(UUID) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.is_staff(UUID) TO authenticated, service_role;

-- 2. Profiles table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  job_title TEXT NOT NULL DEFAULT 'Visitante',
  phone TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users and staff can view profiles"
ON public.profiles FOR SELECT TO authenticated
USING (id = (SELECT auth.uid()) OR (SELECT public.is_staff((SELECT auth.uid()))));

CREATE POLICY "Users can update own profile"
ON public.profiles FOR UPDATE TO authenticated
USING (id = (SELECT auth.uid()))
WITH CHECK (id = (SELECT auth.uid()));

CREATE POLICY "Users can insert own profile"
ON public.profiles FOR INSERT TO authenticated
WITH CHECK (id = (SELECT auth.uid()));

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1))
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 3. Vehicles inventory table
CREATE TABLE public.vehicles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  brand TEXT NOT NULL,
  model TEXT NOT NULL,
  version TEXT NOT NULL DEFAULT '',
  year_fab INT NOT NULL,
  year_model INT NOT NULL,
  price NUMERIC(12,2) NOT NULL CHECK (price >= 0),
  cost_price NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (cost_price >= 0),
  km INT NOT NULL DEFAULT 0 CHECK (km >= 0),
  fuel TEXT NOT NULL DEFAULT 'Flex',
  transmission TEXT NOT NULL DEFAULT 'Automático',
  color TEXT NOT NULL DEFAULT 'Preta',
  plate_end TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'reserved', 'sold')),
  featured BOOLEAN NOT NULL DEFAULT false,
  description TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL DEFAULT '',
  optionals TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT ON public.vehicles TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.vehicles TO authenticated;
GRANT ALL ON public.vehicles TO service_role;

ALTER TABLE public.vehicles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view available or reserved vehicles"
ON public.vehicles FOR SELECT TO anon
USING (status IN ('available', 'reserved'));

CREATE POLICY "Authenticated can view vehicles"
ON public.vehicles FOR SELECT TO authenticated
USING (status IN ('available', 'reserved') OR (SELECT public.is_staff((SELECT auth.uid()))));

CREATE POLICY "Staff can insert vehicles"
ON public.vehicles FOR INSERT TO authenticated
WITH CHECK ((SELECT public.is_staff((SELECT auth.uid()))));

CREATE POLICY "Staff can update vehicles"
ON public.vehicles FOR UPDATE TO authenticated
USING ((SELECT public.is_staff((SELECT auth.uid()))))
WITH CHECK ((SELECT public.is_staff((SELECT auth.uid()))));

CREATE POLICY "Staff can delete vehicles"
ON public.vehicles FOR DELETE TO authenticated
USING ((SELECT public.is_staff((SELECT auth.uid()))));

-- 4. Pub menu items table
CREATE TABLE public.pub_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('drink_autoral', 'chopp_cerveja', 'sem_alcool', 'petisco', 'burguer_prato')),
  description TEXT NOT NULL DEFAULT '',
  garnish_note TEXT NOT NULL DEFAULT '',
  price NUMERIC(10,2) NOT NULL CHECK (price >= 0),
  cost_price NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (cost_price >= 0),
  stock_qty INT NOT NULL DEFAULT 20 CHECK (stock_qty >= 0),
  available BOOLEAN NOT NULL DEFAULT true,
  featured BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT ON public.pub_items TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.pub_items TO authenticated;
GRANT ALL ON public.pub_items TO service_role;

ALTER TABLE public.pub_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view available pub items"
ON public.pub_items FOR SELECT TO anon
USING (available = true);

CREATE POLICY "Authenticated can view pub items"
ON public.pub_items FOR SELECT TO authenticated
USING (available = true OR (SELECT public.is_staff((SELECT auth.uid()))));

CREATE POLICY "Staff can insert pub items"
ON public.pub_items FOR INSERT TO authenticated
WITH CHECK ((SELECT public.is_staff((SELECT auth.uid()))));

CREATE POLICY "Staff can update pub items"
ON public.pub_items FOR UPDATE TO authenticated
USING ((SELECT public.is_staff((SELECT auth.uid()))))
WITH CHECK ((SELECT public.is_staff((SELECT auth.uid()))));

CREATE POLICY "Staff can delete pub items"
ON public.pub_items FOR DELETE TO authenticated
USING ((SELECT public.is_staff((SELECT auth.uid()))));

-- 5. Pub orders table
CREATE TABLE public.pub_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name TEXT NOT NULL,
  table_number TEXT NOT NULL DEFAULT 'Balcão',
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'preparing', 'ready', 'delivered', 'paid', 'cancelled')),
  total_amount NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (total_amount >= 0),
  notes TEXT DEFAULT '',
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT INSERT ON public.pub_orders TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.pub_orders TO authenticated;
GRANT ALL ON public.pub_orders TO service_role;

ALTER TABLE public.pub_orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can place a pub order"
ON public.pub_orders FOR INSERT TO anon, authenticated
WITH CHECK (total_amount >= 0);

CREATE POLICY "Staff can view pub orders"
ON public.pub_orders FOR SELECT TO authenticated
USING ((SELECT public.is_staff((SELECT auth.uid()))));

CREATE POLICY "Staff can update pub orders"
ON public.pub_orders FOR UPDATE TO authenticated
USING ((SELECT public.is_staff((SELECT auth.uid()))))
WITH CHECK ((SELECT public.is_staff((SELECT auth.uid()))));

CREATE POLICY "Staff can delete pub orders"
ON public.pub_orders FOR DELETE TO authenticated
USING ((SELECT public.is_staff((SELECT auth.uid()))));

-- 6. Vehicle leads / visit requests
CREATE TABLE public.vehicle_leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vehicle_id UUID REFERENCES public.vehicles(id) ON DELETE SET NULL,
  vehicle_label TEXT NOT NULL DEFAULT '',
  customer_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT DEFAULT '',
  message TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'scheduled', 'closed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX vehicle_leads_vehicle_id_idx ON public.vehicle_leads (vehicle_id);

GRANT INSERT ON public.vehicle_leads TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.vehicle_leads TO authenticated;
GRANT ALL ON public.vehicle_leads TO service_role;

ALTER TABLE public.vehicle_leads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can submit a vehicle lead"
ON public.vehicle_leads FOR INSERT TO anon, authenticated
WITH CHECK (length(trim(customer_name)) > 0 AND length(trim(phone)) > 0);

CREATE POLICY "Staff can view leads"
ON public.vehicle_leads FOR SELECT TO authenticated
USING ((SELECT public.is_staff((SELECT auth.uid()))));

CREATE POLICY "Staff can update leads"
ON public.vehicle_leads FOR UPDATE TO authenticated
USING ((SELECT public.is_staff((SELECT auth.uid()))))
WITH CHECK ((SELECT public.is_staff((SELECT auth.uid()))));

CREATE POLICY "Staff can delete leads"
ON public.vehicle_leads FOR DELETE TO authenticated
USING ((SELECT public.is_staff((SELECT auth.uid()))));

-- 7. ERP financial transactions
CREATE TABLE public.erp_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type TEXT NOT NULL CHECK (type IN ('income', 'expense')),
  category TEXT NOT NULL CHECK (category IN ('vehicle_sale', 'vehicle_purchase', 'pub_order', 'maintenance', 'fixed_cost', 'other')),
  description TEXT NOT NULL,
  amount NUMERIC(12,2) NOT NULL CHECK (amount > 0),
  transaction_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.erp_transactions TO authenticated;
GRANT ALL ON public.erp_transactions TO service_role;

ALTER TABLE public.erp_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff can view erp transactions"
ON public.erp_transactions FOR SELECT TO authenticated
USING ((SELECT public.is_staff((SELECT auth.uid()))));

CREATE POLICY "Staff can insert erp transactions"
ON public.erp_transactions FOR INSERT TO authenticated
WITH CHECK ((SELECT public.is_staff((SELECT auth.uid()))));

CREATE POLICY "Staff can update erp transactions"
ON public.erp_transactions FOR UPDATE TO authenticated
USING ((SELECT public.is_staff((SELECT auth.uid()))))
WITH CHECK ((SELECT public.is_staff((SELECT auth.uid()))));

CREATE POLICY "Staff can delete erp transactions"
ON public.erp_transactions FOR DELETE TO authenticated
USING ((SELECT public.is_staff((SELECT auth.uid()))));

-- 8. Seed real Espaço Veicoli inventory
INSERT INTO public.vehicles (brand, model, version, year_fab, year_model, price, cost_price, km, fuel, transmission, color, plate_end, status, featured, description, image_url, optionals) VALUES
('Toyota', 'Corolla', '2.0 XEi 16V CVT', 2023, 2024, 145990.00, 128000.00, 41000, 'Flex', 'Automático', 'Preta', '4', 'available', true, 'Elegância, conforto e excelente custo-benefício. Revisado em concessionária, pronto para rodar.', 'https://imgserver.autocarro.com.br/fotos/grande/1871650_toyota-corolla-2-0-xei-16v-2024-preta_9bd81e.jpg', ARRAY['Bancos de couro', 'Central multimídia', 'Câmera de ré', 'Piloto automático', 'Painel digital', 'Chave presencial']),
('Hyundai', 'Creta', '1.0 Platinum TGDI Turbo', 2024, 2025, 138990.00, 121000.00, 42000, 'Flex', 'Automático', 'Preta', '6', 'available', true, 'Único proprietário, todas as revisões na concessionária Hyundai e garantia de fábrica vigente.', 'https://imgserver.autocarro.com.br/fotos/grande/hyundai-creta-1.0-platinum-tgdi-12v-2025-preta_dfbe0fb6f40.jpg', ARRAY['Teto solar panorâmico', 'Bancos de couro', 'Painel digital', 'Câmera 360º', 'Sensor de chuva', 'Carregador por indução']),
('GWM', 'Haval H6', 'HEV Premium Híbrido', 2024, 2024, 198900.00, 176000.00, 18500, 'Híbrido', 'Automático', 'Cinza', '8', 'available', true, 'SUV híbrido de alta performance, acabamento refinado e pacote completo de assistência à condução.', 'https://imgserver.autocarro.com.br/fotos/grande/gwm-haval-h6-hev-premium-2024-cinza_97d3bb90923.jpg', ARRAY['Híbrido 243cv', 'Teto panorâmico', 'ACC Adaptativo', 'Head-Up Display', 'Bancos ventilados']),
('Jeep', 'Compass', '2.0 Trailhawk 4x4 Diesel', 2021, 2021, 149900.00, 131000.00, 64000, 'Diesel', 'Automático', 'Cinza', '2', 'available', false, 'Tração 4x4 com seletor de terreno, robustez e conforto para cidade e estrada.', 'https://imgserver.autocarro.com.br/fotos/grande/jeep-compass-2-0-trailhawk-4x4-2021-cinza_9e6b5067df8.jpg', ARRAY['Tração 4x4', 'Bancos de couro', 'Central multimídia', 'Sensor de estacionamento', 'Controle de estabilidade']),
('Honda', 'HR-V', '1.8 EX FlexOne CVT', 2020, 2020, 108990.00, 94500.00, 58000, 'Flex', 'Automático', 'Bordô', '1', 'available', false, 'SUV compacto referência em espaço interno, confiabilidade mecânica e baixa desvalorização.', 'https://imgserver.autocarro.com.br/fotos/grande/honda-hr-v-1.8-ex-flexone-16v-2020-bordo_1d91c47586a.jpg', ARRAY['Ar digital', 'Freio de mão eletrônico', 'Câmera de ré', 'Rodas de liga leve', 'Paddle shifts']),
('Volkswagen', 'Fusca', '1200 Clássico Colecionador', 1966, 1966, 68900.00, 52000.00, 48000, 'Gasolina', 'Manual', 'Verde', '0', 'available', true, 'Exemplar clássico restaurado com extremo cuidado. Peça de destaque no showroom Espaço Veicoli.', 'https://imgserver.autocarro.com.br/fotos/grande/1853802_volkswagen-fusca-1200-1966-verde_42f6c6.jpg', ARRAY['Placa preta', 'Interior restaurado', 'Rádio de época', 'Documentação em dia']);

-- 9. Seed creative automotive-themed Pub menu items (fictitious, editable in ERP)
INSERT INTO public.pub_items (name, category, description, garnish_note, price, cost_price, stock_qty, available, featured) VALUES
('V8 Old Fashioned', 'drink_autoral', 'Bourbon envelhecido, xarope de demerara tostado, Angostura e bitter de laranja.', 'Servido em copo baixo com gelo cristal gravado e defumação de alecrim na cúpula, simulando escapamento quente.', 42.00, 14.50, 30, true, true),
('Nitro Negroni', 'drink_autoral', 'Gin seco, Campari, vermute tinto artesanal e toque de café cold brew.', 'Guarnecido com casca de laranja flambada e mexedor metálico em formato de chave de boca.', 39.00, 13.00, 35, true, true),
('Turbo Espresso', 'drink_autoral', 'Vodka premium, licor de café, espresso tirado na hora e espuma cremosa.', 'Finalizado com três grãos de café alinhados em “marcha” e pó de cacau sobre estêncil de velocímetro.', 38.00, 11.50, 28, true, true),
('Pit Stop Mule', 'drink_autoral', 'Vodka, limão taiti, xarope de gengibre picante e espuma cítrica de capim-limão.', 'Servido em caneca de cobre escovado gelada com rodela de limão desidratado estilo roda raiada.', 36.00, 10.50, 40, true, false),
('Óleo 5W30 Sour', 'drink_autoral', 'Whisky escocês, suco de limão siciliano, xarope de mel gaúcho e float de vinho tinto Tannat.', 'Camada escura de vinho no topo remetendo ao óleo lubrificante, servido com porta-copo de disco de freio.', 41.00, 13.80, 25, true, false),
('Chopp IPA Garagem 473ml', 'chopp_cerveja', 'Chopp artesanal gaúcho Indian Pale Ale, amargor equilibrado e notas cítricas.', 'Servido bem gelado na caldereta personalizada Espaço Veicoli.', 24.00, 8.50, 80, true, false),
('Chopp Pilsen Passo d''Areia 473ml', 'chopp_cerveja', 'Pilsen puro malte leve, refrescante e com colarinho cremoso.', 'Tirado na pressão ideal com bolacha temática.', 18.00, 6.00, 100, true, false),
('Zero Km Spritz (Sem Álcool)', 'sem_alcool', 'Suco de grapefruit, água tônica artesanal, xarope de tangerina e alecrim fresco.', 'Perfeito para quem vai dirigir ou fazer test-drive — servido em taça alta com ramo de alecrim.', 26.00, 7.50, 45, true, true),
('Smash V6 Duplo', 'burguer_prato', 'Dois blends bovinos de 90g na chapa, cheddar inglês derretido, cebola caramelizada no bourbon e pão brioche.', 'Servido na frigideira de ferro fundido com fritas rústicas e aioli defumado.', 48.00, 17.00, 25, true, true),
('Costela 12 Horas no Bafo', 'burguer_prato', 'Costela bovina desfiada, molho barbecue artesanal de café e pão de fermentação natural tostado.', 'Acompanha pickles da casa e batatas rústicas.', 56.00, 21.00, 18, true, false),
('Porção Torque (Fritas & Pastrami)', 'petisco', 'Batatas rústicas crocantes cobertas com pastrami artesanal desfiado, creme de queijo e cebolinha.', 'Ideal para compartilhar na mesa enquanto conversa sobre o próximo carro.', 44.00, 15.00, 30, true, false),
('Bolinho de Costela (6 un.)', 'petisco', 'Bolinhos crocantes recheados com costela bovina e queijo colonial gaúcho.', 'Servidos com geleia de pimenta defumada.', 36.00, 12.00, 35, true, false);

-- 10. Seed sample ERP financial transactions
INSERT INTO public.erp_transactions (type, category, description, amount, transaction_date) VALUES
('income', 'vehicle_sale', 'Venda VW Fox Connect 1.6 2020 (Placa final 4)', 61990.00, CURRENT_DATE - INTERVAL '6 days'),
('expense', 'vehicle_purchase', 'Aquisição Hyundai Creta Platinum 2025 para estoque', 121000.00, CURRENT_DATE - INTERVAL '5 days'),
('income', 'vehicle_sale', 'Venda Chevrolet Cruze LT 1.4 Turbo 2019', 81990.00, CURRENT_DATE - INTERVAL '3 days'),
('expense', 'maintenance', 'Higienização, polimento e revisão pré-venda (3 veículos)', 3450.00, CURRENT_DATE - INTERVAL '2 days'),
('income', 'pub_order', 'Fechamento de caixa pré-inauguração Pub (eventos convidados)', 2840.00, CURRENT_DATE - INTERVAL '1 day'),
('expense', 'fixed_cost', 'Aluguel e manutenção Showroom + Pub Rua Paulo Setúbal, 36', 9800.00, CURRENT_DATE);
