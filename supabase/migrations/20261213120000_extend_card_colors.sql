-- Add navy and plum card colors so cards are easier to tell apart.
-- Must match CARD_COLORS in src/features/cards/cards.constants.ts.

alter table public.payment_cards drop constraint if exists payment_cards_color_check;

alter table public.payment_cards
  add constraint payment_cards_color_check
  check (color in ('graphite', 'gold', 'jade', 'navy', 'plum'));
