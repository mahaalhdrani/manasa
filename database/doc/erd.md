erDiagram

%% ------------------------------
%% USERS & IDENTITY
%% ------------------------------
users {
    bigint id PK
    string email UK
    string phone UK
    string password
    boolean is_active
    timestamp email_verified_at
    timestamp created_at
    timestamp updated_at
    timestamp deleted_at
}

profiles {
    bigint id PK
    bigint user_id FK
    string name
    string avatar
    text address
    decimal latitude
    decimal longitude
}

stores {
    bigint id PK
    bigint user_id FK
    string name
    text description
    boolean is_verified
    timestamp created_at
}

%% ------------------------------
%% ROLES & PERMISSIONS
%% ------------------------------
roles {
    bigint id PK
    string name
}

permissions {
    bigint id PK
    string name
}

model_has_roles {
    bigint user_id FK
    bigint role_id FK
}

role_has_permissions {
    bigint role_id FK
    bigint permission_id FK
}

%% ------------------------------
%% CRAFTS (Hierarchy optimized)
%% ------------------------------
crafts {
    bigint id PK
    string name
    string slug UK
    bigint parent_id FK
    string path
}

craftsman_crafts {
    bigint id PK
    bigint user_id FK
    bigint craft_id FK
    boolean is_primary
    int experience_years
}

%% ------------------------------
%% PRODUCTS & SERVICES
%% ------------------------------
products {
    bigint id PK
    bigint store_id FK
    bigint craft_id FK
    string title
    text description
    decimal price
    int stock
    int preparation_days
    json attributes
    boolean is_active
}

services {
    bigint id PK
    bigint store_id FK
    bigint craft_id FK
    string title
    text description
    enum price_type
    decimal base_price
    int duration_minutes
    boolean is_active
}

%% ------------------------------
%% ORDERS SYSTEM
%% ------------------------------
orders {
    bigint id PK
    bigint buyer_id FK
    bigint store_id FK
    decimal subtotal
    decimal shipping_cost
    decimal total_amount
    enum status
    bigint city_id FK
    text location
    datetime scheduled_date
    string payment_method
    timestamp created_at
}

order_items {
    bigint id PK
    bigint order_id FK
    enum item_type
    bigint item_id
    int quantity
    decimal price
}

order_status_logs {
    bigint id PK
    bigint order_id FK
    string status
    text notes
    timestamp created_at
}

%% ------------------------------
%% CARTS
%% ------------------------------
cart_products {
    bigint id PK
    bigint user_id FK
    bigint product_id FK
    int quantity
}

cart_services {
    bigint id PK
    bigint user_id FK
    bigint service_id FK
}

%% ------------------------------
%% REVIEWS
%% ------------------------------
reviews {
    bigint id PK
    bigint order_id FK
    bigint reviewer_id FK
    bigint product_id FK
    bigint service_id FK
    int rating
    text comment
    text reply
}

%% ------------------------------
%% PAYMENTS
%% ------------------------------
payments {
    bigint id PK
    bigint order_id FK
    decimal amount
    string currency
    string gateway
    string transaction_id
    enum status
    json metadata
    timestamp created_at
}

%% ------------------------------
%% SUBSCRIPTIONS
%% ------------------------------
subscriptions {
    bigint id PK
    bigint store_id FK
    enum package
    decimal amount
    date start_date
    date end_date
    boolean is_active
}

%% ------------------------------
%% VERIFICATION
%% ------------------------------
verification_requests {
    bigint id PK
    bigint user_id FK
    enum status
    text admin_notes
    bigint reviewed_by FK
}

%% ------------------------------
%% COMMUNICATION
%% ------------------------------
messages {
    bigint id PK
    bigint from_user_id FK
    bigint to_user_id FK
    bigint order_id FK
    text message
    boolean is_read
}

notifications {
    bigint id PK
    bigint user_id FK
    string type
    text content
    boolean is_read
}

%% ------------------------------
%% ATTACHMENTS (Polymorphic)
%% ------------------------------
attachments {
    bigint id PK
    string file_path
    string attachable_type
    bigint attachable_id
    boolean is_primary
}

%% ------------------------------
%% SEO
%% ------------------------------
seo_metadata {
    bigint id PK
    string seoable_type
    bigint seoable_id
    string meta_title
    text meta_description
}

%% ------------------------------
%% SETTINGS
%% ------------------------------
site_settings {
    bigint id PK
    string key
    text value
}

store_settings {
    bigint id PK
    bigint store_id FK
    string key
    text value
}

%% ------------------------------
%% RECOMMENDATION SYSTEM
%% ------------------------------
product_recommendations {
    bigint id PK
    bigint product_id FK
    bigint recommended_product_id FK
    float score
}

user_behaviors {
    bigint id PK
    bigint user_id FK
    string type
    bigint target_id
    string target_type
}

%% ------------------------------
%% SEARCH LOGS
%% ------------------------------
search_logs {
    bigint id PK
    bigint user_id FK
    string keyword
    json filters
    timestamp created_at
}

%% ------------------------------
%% LOCATION
%% ------------------------------
countries {
    bigint id PK
    string name
}

governorates {
    bigint id PK
    bigint country_id FK
    string name
}

cities {
    bigint id PK
    bigint governorate_id FK
    string name
}

%% ------------------------------
%% RELATIONS
%% ------------------------------
users ||--|| profiles : has
users ||--|| stores : owns
users ||--o{ orders : places
users ||--o{ messages : sends
users ||--o{ notifications : receives
users ||--o{ search_logs : searches

stores ||--o{ products : owns
stores ||--o{ services : owns
stores ||--o{ orders : receives
stores ||--o{ subscriptions : has

orders ||--o{ order_items : contains
orders ||--o{ payments : paid_by
orders ||--o{ messages : related
orders ||--o{ order_status_logs : tracked

products ||--o{ reviews : reviewed
services ||--o{ reviews : reviewed

products ||--o{ product_recommendations : related

cities ||--o{ orders : used_in
