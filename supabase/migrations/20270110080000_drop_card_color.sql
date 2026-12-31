-- Run only after every phone has the app update that stops reading this column.
-- Until then, older versions cannot load cards.
alter table public.payment_cards drop column color;
