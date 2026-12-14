# Card network logos

The nine SVGs in `network-logos.json` come from [Datatrans payment-logos](https://github.com/datatrans/payment-logos/tree/b4175c79813792f1e2ab16c10cfd9f15d5af0e77/assets/cards).
The keys match the app's network IDs. The `amex` entry uses `american-express.svg`.
The marks belong to their respective owners.

Keep the XML local so `NetworkMark` can render it offline with `react-native-svg`.
Use only self-contained SVGs with a 120 × 80 viewBox. Unknown networks have no mark.
