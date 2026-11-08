-- ==============================================================================
-- CCC ARENA — SEED DATA SCRIPT
-- Idempotent initial seed data for games, communities, and tournaments
-- ==============================================================================

-- 1. Games
INSERT INTO public.games (title, slug, genre, description, cover_image, accent_color, platforms, developer_name, player_count_label, player_count_num, popularity_score, is_ethiopian_spotlight, is_featured, price_etb, status)
VALUES
  ('Apex Legends', 'apex-legends', 'Battle Royale', 'Conquer with character in Apex Legends, a free-to-play battle royale shooter where legendary characters with powerful abilities team up to battle for fame and fortune.', 'https://images.unsplash.com/photo-1758179762049-615d9aac58ea?auto=format&fit=crop&w=1000&q=85', '#ec775c', '{"PC", "Console"}', 'Respawn Entertainment', '184K playing', 184000, 98, false, true, 0, 'published'),
  ('Valorant', 'valorant', 'Tactical FPS', 'A 5v5 character-based tactical shooter where precise gunplay meets unique agent abilities in high-stakes competitive matches.', 'https://images.unsplash.com/photo-1715279240000-9a50953e327d?auto=format&fit=crop&w=1200&q=85', '#8b5cf6', '{"PC"}', 'Riot Games', '92K playing', 92000, 95, false, true, 0, 'published'),
  ('Cyber Rally', 'cyber-rally', 'Racing', 'High-speed anti-gravity cyber racing set in retro-futuristic urban circuits across Neo-Addis.', 'https://images.unsplash.com/photo-1759171053096-e7dbe7c36eb6?auto=format&fit=crop&w=1000&q=85', '#a3e635', '{"PC", "Console"}', 'Velocity Labs', '41K playing', 41000, 88, false, true, 450, 'published'),
  ('Abyss Protocol', 'abyss-protocol', 'Action RPG', 'Descend into the uncharted subterranean tech ruins of an ancient civilization with tactical party raids.', 'https://images.unsplash.com/photo-1643489096329-ab168c1c8d14?auto=format&fit=crop&w=1000&q=85', '#4ecdc4', '{"PC"}', 'Aetherium Games', '28K playing', 28000, 84, false, true, 800, 'published'),
  ('Kiros: Origins', 'kiros-origins', 'Ethiopian Action RPG', 'An epic journey inspired by Ethiopian history and myth. Forge weapons from celestial iron and defend the kingdom of Axum.', 'https://images.unsplash.com/photo-1668003314070-9ef38c3cafb8?auto=format&fit=crop&w=1000&q=85', '#a3e635', '{"PC", "Console"}', 'Blue Nile Interactive', 'Local spotlight', 12500, 99, true, true, 350, 'published'),
  ('Lucy’s Journey', 'lucys-journey', 'Narrative Adventure', 'A poignant exploration of humanity origins set in ancient landscapes of the Awash Valley with evocative handcrafted art.', 'https://images.unsplash.com/photo-1771495562804-373fb516114c?auto=format&fit=crop&w=1000&q=85', '#f6c85f', '{"PC", "Mobile"}', 'Red Sea Creations', 'Made in Addis', 8400, 92, true, true, 200, 'published'),
  ('Neon Tactics', 'neon-tactics', 'Strategy', 'Turn-based tactical cyber warfare on hexagonal grids. Deploy drone swarms, override circuits, and out-think rivals.', 'https://images.unsplash.com/photo-1585620385456-4759f9b5c7d9?auto=format&fit=crop&w=1000&q=85', '#8b5cf6', '{"PC"}', 'Gridlock Studios', '14K playing', 14000, 78, false, false, 300, 'published'),
  ('Zero Hour', 'zero-hour', 'Competitive FPS', 'Close-quarters tactical breach and clear operations requiring coordinated squad breaching and split-second reflexes.', 'https://images.unsplash.com/photo-1643489096329-ab168c1c8d14?auto=format&fit=crop&w=1000&q=85', '#f45b69', '{"PC"}', 'Attrition Games', '18K playing', 18000, 81, false, false, 0, 'published')
ON CONFLICT (slug) DO UPDATE
SET
  title = EXCLUDED.title,
  genre = EXCLUDED.genre,
  cover_image = EXCLUDED.cover_image,
  is_ethiopian_spotlight = EXCLUDED.is_ethiopian_spotlight;

-- 2. Communities
INSERT INTO public.communities (name, slug, description, cover_image, initials, category, member_count, online_count)
VALUES
  ('Ethio Esports Network', 'ethio-esports-network', 'Ethiopia’s home for competitive gaming. Find events, teams, and local news.', 'https://images.unsplash.com/photo-1668003314070-9ef38c3cafb8?auto=format&fit=crop&w=1000&q=85', 'EE', 'Esports', 18200, 432),
  ('Apex Africa', 'apex-africa', 'Squads, scrims, coaching and community tournaments across the continent.', 'https://images.unsplash.com/photo-1758179762049-615d9aac58ea?auto=format&fit=crop&w=1000&q=85', 'AA', 'Competitive', 12400, 310),
  ('Indie Devs Ethiopia', 'indie-devs-ethiopia', 'A collaborative space for game makers, artists, writers and curious players.', 'https://images.unsplash.com/photo-1771495562804-373fb516114c?auto=format&fit=crop&w=1000&q=85', 'ID', 'Development', 4800, 142),
  ('Valorant Addis', 'valorant-addis', 'Ranked teammates, weekly customs, and a very active LFG community.', 'https://images.unsplash.com/photo-1715279240000-9a50953e327d?auto=format&fit=crop&w=1200&q=85', 'VA', 'Casual & Ranked', 9100, 225)
ON CONFLICT (slug) DO UPDATE
SET
  name = EXCLUDED.name,
  description = EXCLUDED.description;

-- 3. Tournaments
INSERT INTO public.tournaments (title, slug, game_title, description, banner_image, prize_pool, prize_amount_etb, max_teams, registered_teams, start_date, registration_deadline, venue, is_online, status)
VALUES
  ('Addis Masters Cup', 'addis-masters-cup', 'Valorant', '5v5 In-person finals at Millennium Hall. The premier collegiate and grassroots Valorant tournament of the Horn.', 'https://images.unsplash.com/photo-1668003314070-9ef38c3cafb8?auto=format&fit=crop&w=1000&q=85', '120,000 ETB', 120000, 32, 28, now() + interval '5 days', now() + interval '3 days', 'Millennium Hall, Addis Ababa', false, 'registration_open'),
  ('Horn of Africa Open', 'horn-of-africa-open', 'FC 25', 'Pan-African online championship featuring the best virtual footballers on the continent.', 'https://images.unsplash.com/photo-1585620385456-4759f9b5c7d9?auto=format&fit=crop&w=1000&q=85', '$2,500', 275000, 128, 116, now() + interval '12 days', now() + interval '8 days', 'Online', true, 'registration_open'),
  ('Night Shift Series', 'night-shift-series', 'Apex Legends', 'Trios high-kill race bracket under the virtual night sky. Fast-paced and broadcast live.', 'https://images.unsplash.com/photo-1759171053096-e7dbe7c36eb6?auto=format&fit=crop&w=1000&q=85', '$5,000', 550000, 60, 43, now() + interval '20 days', now() + interval '15 days', 'Online', true, 'registration_open')
ON CONFLICT (slug) DO UPDATE
SET
  title = EXCLUDED.title,
  prize_pool = EXCLUDED.prize_pool;

