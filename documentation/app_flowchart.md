flowchart TD
  Start[Start] --> AuthCheck{Authenticated?}
  AuthCheck -- No --> Login[Show Login Page]
  Login -->|Submit Credentials| AuthCheck
  AuthCheck -- Yes --> Dashboard[Show Dashboard]
  Dashboard -->|Click Add Transaction| AddTxn[Open Transaction Form]
  AddTxn -->|Submit Form| CreateTxn[Call POST api transactions]
  CreateTxn --> DB[Database]
  DB -->|Response| TxnSaved[Transaction Saved]
  TxnSaved --> Dashboard
  Dashboard -->|Click Add Category| AddCat[Open Category Form]
  AddCat -->|Submit Form| CreateCat[Call POST api categories]
  CreateCat --> DB
  DB -->|Response| CatSaved[Category Saved]
  CatSaved --> Dashboard
  Dashboard -->|Click View Reports| ViewReports[Open Reports Page]