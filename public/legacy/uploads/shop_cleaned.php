<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

// Database Connection
$host = "localhost";
$user = "root";
$pass = "";
$dbname = "rancorous_shop";

$conn = new mysqli($host, $user, $pass, $dbname);
if ($conn->connect_error) {
    die("Database connection failed: " . $conn->connect_error);
}

// Create products table if it doesn't exist
$createTableSQL = "CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100) NOT NULL,
    price DECIMAL(10,2) NOT NULL DECIMAL(10,2),
    image VARCHAR(255) NOT NULL,
    badge VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    stock INT DEFAULT 0
)";

if (!$conn->query($createTableSQL)) {
    die("Error creating table: " . $conn->error);
}

// Check if products table is empty and insert sample data
$checkProducts = $conn->query("SELECT COUNT(*) as count FROM products");
if ($checkProducts === false) {
    die("Error checking products: " . $conn->error);
}
$row = $checkProducts->fetch_assoc();
if ($row['count'] == 0) {
    $sampleProducts = [
        ["Himalayan Salt Lamp", "Authentic pink salt from the Himalayas", "home", 2500, 3000, "salt-lamp.jpg", "Best Seller"],
        ["Turmeric Powder", "Organic turmeric with high curcumin content", "spices", 1200, NULL, "turmeric.jpg", NULL],
        ["Yarsagumba", "Premium quality caterpillar fungus", "herbs", 15000, 18000, "yarsagumba.jpg", "Limited"],
        ["Essential Oil Set", "Set of 5 therapeutic grade essential oils", "wellness", 4500, 5000, "oil-set.jpg", "New"],
        ["Handmade Soap", "Natural herbal soap with neem and turmeric", "bath", 800, NULL, "soap.jpg", NULL],
        ["Ayurvedic Tea", "Traditional herbal tea blend", "beverages", 1500, 1800, "tea.jpg", "Popular"],
        ["Rose Water", "Pure rose water toner", "skincare", 1200, NULL, "rose-water.jpg", NULL],
        ["Neem Oil", "Cold-pressed neem oil", "skincare", 1800, 2000, "neem-oil.jpg", "Sale"],
        ["Incense Sticks", "Hand-rolled aromatic incense", "home", 600, NULL, "incense.jpg", NULL],
        ["Copper Bottle", "Ayurvedic copper water bottle", "wellness", 3500, 4000, "copper-bottle.jpg", "Trending"],
        ["Herbal Shampoo", "Natural hair cleanser", "bath", 1400, NULL, "shampoo.jpg", NULL],
        ["Muslin Cloth", "Organic cotton muslin", "home", 900, 1000, "muslin.jpg", "Eco"]
    ];

    $stmt = $conn->prepare("INSERT INTO products (name, description, category, price, image, badge) VALUES (?, ?, ?, ?, ?, ?, ?)");
    if (!$stmt) {
        die("Prepare failed: " . $conn->error);
    }
    
    foreach ($sampleProducts as $product) {
        $stmt->bind_param("sssdsss", $product[0], $product[1], $product[2], $product[3], $product[4], $product[5], $product[6]);
        if (!$stmt->execute()) {
            die("Execute failed: " . $stmt->error);
        }
    }
    $stmt->close();
}

// Get all unique categories for filters
$categoryQuery = "SELECT DISTINCT category FROM products";
$categoryResult = $conn->query($categoryQuery);
if ($categoryResult === false) {
    die("Error fetching categories: " . $conn->error);
}
$categories = [];
while ($row = $categoryResult->fetch_assoc()) {
    $categories[] = $row['category'];
}

// Get filter parameters
$selectedCategory = isset($_GET['category']) ? $_GET['category'] : '';
$minPrice = isset($_GET['min_price']) ? (float)$_GET['min_price'] : 0;
$maxPrice = isset($_GET['max_price']) ? (float)$_GET['max_price'] : 50000;
$sortBy = isset($_GET['sort']) ? $_GET['sort'] : '';

// Pagination
$productsPerPage = 12;
$page = isset($_GET['page']) ? (int)$_GET['page'] : 1;
if ($page < 1) $page = 1;
$offset = ($page - 1) * $productsPerPage;

// Build SQL query with filters
$sql = "SELECT * FROM products WHERE 1=1";
$params = [];
$types = "";

// Category filter
if (!empty($selectedCategory)) {
    $sql .= " AND category = ?";
    $params[] = $selectedCategory;
    $types .= "s";
}

// Price range filter
$sql .= " AND price BETWEEN ? AND ?";
$params[] = $minPrice;
$params[] = $maxPrice;
$types .= "dd";

// Sorting
switch ($sortBy) {
    case 'price_asc':
        $sql .= " ORDER BY price ASC";
        break;
    case 'price_desc':
        $sql .= " ORDER BY price DESC";
        break;
    case 'name_asc':
        $sql .= " ORDER BY name ASC";
        break;
    case 'name_desc':
        $sql .= " ORDER BY name DESC";
        break;
    case 'newest':
        $sql .= " ORDER BY created_at DESC";
        break;
    default:
        $sql .= " ORDER BY category, name";
}

// Count total products (for pagination)
$countSql = str_replace("SELECT *", "SELECT COUNT(*) as total", $sql);
$countStmt = $conn->prepare($countSql);
if ($countStmt === false) {
    die("Prepare failed: " . $conn->error);
}
if (!empty($types)) {
    $countStmt->bind_param($types, ...$params);
}
if (!$countStmt->execute()) {
    die("Execute failed: " . $countStmt->error);
}
$countResult = $countStmt->get_result();
if ($countResult === false) {
    die("Get result failed: " . $countStmt->error);
}
$totalRow = $countResult->fetch_assoc();
$totalProducts = $totalRow['total'];
$totalPages = ceil($totalProducts / $productsPerPage);
$countStmt->close();

// Add LIMIT for pagination
$sql .= " LIMIT ?, ?";
$params[] = $offset;
$types .= "i";
$params[] = $productsPerPage;
$types .= "i";

// Execute main query
$stmt = $conn->prepare($sql);
if ($stmt === false) {
    die("Prepare failed: " . $conn->error);
}
if (!empty($types)) {
    $stmt->bind_param($types, ...$params);
}
if (!$stmt->execute()) {
    die("Execute failed: " . $stmt->error);
}
$result = $stmt->get_result();
if ($result === false) {
    die("Get result failed: " . $stmt->error);
}
?>

<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Shop | RANCOROUS | Luxury Wellness Solutions</title>
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="Premium Nepali wellness products and traditional remedies">
  
  <!-- Google Fonts -->
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600;700&family=Montserrat:wght@300;400;500;600&display=swap" rel="stylesheet">
  <!-- Font Awesome -->
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
  <!-- AOS (Animate On Scroll) -->
  <link href="https://unpkg.com/aos@2.3.1/dist/aos.css" rel="stylesheet">
  <!-- GSAP for advanced animations -->
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.11.4/gsap.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.11.4/ScrollTrigger.min.js"></script>

  <style>
    /* ===== LUXURY DESIGN SYSTEM ===== */
    :root {
      --gold: #d4af37;
      --gold-light: #e8d28a;
      --gold-dark: #a78b3d;
      --black: #0a0a0a;
      --dark-gray: #1a1a1a;
      --light-gray: #e0e0e0;
      --white: #ffffff;
      --transition: all 0.6s cubic-bezier(0.165, 0.84, 0.44, 1);
    }

    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    body {
      font-family: 'Montserrat', sans-serif;
      background: var(--black);
      color: var(--light-gray);
      line-height: 1.7;
      overflow-x: hidden;
    }

    /* ===== SMOOTH SCROLLING ===== */
    html {
      scroll-behavior: smooth;
    }

    /* ===== LUXURY HERO SECTION ===== */
    .shop-hero {
      position: relative;
      height: 70vh;
      min-height: 500px;
      max-height: 800px;
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
      text-align: center;
      margin-bottom: 4rem;
    }

    .shop-hero-bg {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      z-index: -1;
      opacity: 0.8;
    }

    .shop-hero-overlay {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: linear-gradient(to bottom, rgba(212, 175, 55, 0.1) 0%, rgba(10, 10, 10, 0.9) 90%);
      z-index: 0;
    }

    .shop-hero-content {
      position: relative;
      z-index: 2;
      padding: 0 20px;
      max-width: 1200px;
      margin: 0 auto;
      color: var(--white);
    }

    .breadcrumb {
      font-size: 0.9rem;
      color: var(--gold-light);
      margin-bottom: 1.5rem;
      display: flex;
      justify-content: center;
      align-items: center;
      flex-wrap: wrap;
    }

    .breadcrumb a {
      color: var(--gold-light);
      text-decoration: none;
      transition: var(--transition);
    }

    .breadcrumb a:hover {
      color: var(--gold);
    }

    .divider {
      margin: 0 10px;
      color: var(--gold-light);
    }

    .shop-hero h1 {
      font-family: 'Cormorant Garamond', serif;
      font-size: 4rem;
      font-weight: 600;
      color: var(--gold);
      margin-bottom: 1.5rem;
      line-height: 1.2;
      text-shadow: 0 2px 10px rgba(0, 0, 0, 0.5);
      letter-spacing: 1px;
    }

    .shop-hero p {
      font-size: 1.2rem;
      max-width: 700px;
      margin: 0 auto 2rem;
      color: var(--light-gray);
    }

    /* ===== ANIMATIONS ===== */
    @keyframes fadeInUp {
      from {
        opacity: 0;
        transform: translateY(30px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .shop-hero-content > * {
      animation: fadeInUp 1s ease-out forwards;
    }

    .breadcrumb {
      animation-delay: 0.3s;
      opacity: 0;
    }

    .shop-hero h1 {
      animation-delay: 0.5s;
      opacity: 0;
    }

    /* ===== SHOP LAYOUT ===== */
    .shop-container {
      max-width: 1400px;
      margin: 0 auto;
      padding: 0 40px;
      display: grid;
      grid-template-columns: 300px 1fr;
      gap: 4rem;
    }

    /* Filters Sidebar */
    .shop-sidebar {
      position: sticky;
      top: 140px;
      height: fit-content;
      background: var(--dark-gray);
      padding: 2rem;
      border-radius: 8px;
      border: 1px solid rgba(212, 175, 55, 0.1);
    }

    .filter-group {
      margin-bottom: 2.5rem;
    }

    .filter-title {
      font-family: 'Cormorant Garamond', serif;
      font-size: 1.5rem;
      color: var(--gold);
      margin-bottom: 1.5rem;
      padding-bottom: 0.5rem;
      border-bottom: 1px solid rgba(212, 175, 55, 0.2);
    }

    .filter-options {
      list-style: none;
    }

    .filter-option {
      margin-bottom: 0.8rem;
    }

    .filter-option label {
      display: flex;
      align-items: center;
      gap: 10px;
      color: var(--light-gray);
      cursor: pointer;
      transition: var(--transition);
    }

    .filter-option label:hover {
      color: var(--gold);
    }

    .filter-option input:checked ~ span {
      color: var(--gold);
      font-weight: 600;
    }

    .custom-checkbox {
      width: 18px;
      height: 18px;
      border: 1px solid var(--gold);
      border-radius: 3px;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: var(--transition);
    }

    .filter-option input:checked ~ .custom-checkbox {
      background: var(--gold);
    }

    .filter-option input:checked ~ .custom-checkbox::after {
      content: '\f00c';
      font-family: 'Font Awesome 6 Free';
      font-weight: 900;
      color: var(--black);
      font-size: 0.7rem;
    }

    .filter-option input {
      display: none;
    }

    /* Enhanced Price Range Slider */
    .price-range-container {
      margin-top: 2rem;
    }

    .price-range {
      width: 100%;
      height: 6px;
      background: rgba(212, 175, 55, 0.1);
      border-radius: 3px;
      position: relative;
      margin-bottom: 2rem;
    }

    .price-range .progress {
      height: 100%;
      left: 0%;
      right: 0%;
      position: absolute;
      background: linear-gradient(90deg, var(--gold-dark), var(--gold));
      border-radius: 3px;
      box-shadow: 0 0 10px rgba(212, 175, 55, 0.3);
    }

    .range-input {
      position: relative;
      height: 6px;
    }

    .range-input input {
      position: absolute;
      width: 100%;
      height: 6px;
      top: -6px;
      background: none;
      pointer-events: none;
      -webkit-appearance: none;
    }

    input[type="range"]::-webkit-slider-thumb {
      height: 20px;
      width: 20px;
      border-radius: 50%;
      background: var(--gold);
      border: 2px solid var(--gold-dark);
      pointer-events: auto;
      -webkit-appearance: none;
      cursor: pointer;
      box-shadow: 0 0 15px rgba(212, 175, 55, 0.5);
      transition: var(--transition);
    }

    input[type="range"]::-webkit-slider-thumb:hover {
      transform: scale(1.2);
      box-shadow: 0 0 20px rgba(212, 175, 55, 0.8);
    }

    .price-input {
      display: flex;
      justify-content: space-between;
      gap: 1rem;
    }

    .price-input .field {
      display: flex;
      align-items: center;
      width: 100%;
      background: var(--black);
      border: 1px solid rgba(212, 175, 55, 0.3);
      border-radius: 4px;
      padding: 0.8rem 1.2rem;
      transition: var(--transition);
    }

    .price-input .field:hover {
      border-color: var(--gold);
    }

    .field span {
      color: var(--gold-light);
      font-size: 0.9rem;
      margin-right: 5px;
    }

    .field input {
      width: 100%;
      background: transparent;
      border: none;
      color: var(--light-gray);
      font-family: 'Montserrat', sans-serif;
      font-size: 0.9rem;
    }

    .filter-button {
      background: var(--gold);
      color: var(--black);
      border: none;
      padding: 1rem 1.5rem;
      border-radius: 4px;
      font-weight: 600;
      cursor: pointer;
      transition: var(--transition);
      font-family: 'Cormorant Garamond', serif;
      font-size: 1.1rem;
      width: 100%;
      letter-spacing: 0.5px;
      text-transform: uppercase;
    }

    .filter-button:hover {
      background: var(--gold-light);
      transform: translateY(-2px);
      box-shadow: 0 5px 15px rgba(212, 175, 55, 0.3);
    }

    /* Products Grid */
    .shop-main {
      display: flex;
      flex-direction: column;
    }

    .shop-toolbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 3rem;
    }

    .results-count {
      color: var(--light-gray);
      font-size: 0.9rem;
    }

    .sort-select {
      background: var(--dark-gray);
      border: 1px solid rgba(212, 175, 55, 0.3);
      border-radius: 4px;
      padding: 0.6rem 1rem;
      color: var(--light-gray);
      font-family: 'Montserrat', sans-serif;
      min-width: 200px;
      cursor: pointer;
      transition: var(--transition);
      appearance: none;
      background-image: url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23d4af37'%3e%3cpath d='M7 10l5 5 5-5z'/%3e%3c/svg%3e");
      background-repeat: no-repeat;
      background-position: right 0.7rem center;
      background-size: 1rem;
    }

    .sort-select:hover {
      background-color: rgba(212, 175, 55, 0.1);
    }

    .products-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 2.5rem;
    }

    /* ===== PRODUCT SECTION ===== */
    .product-card {
      background: var(--dark-gray);
      border-radius: 8px;
      overflow: hidden;
      transition: var(--transition);
      border: 1px solid rgba(212, 175, 55, 0.1);
      position: relative;
    }

    .product-card:hover {
      transform: translateY(-10px);
      box-shadow: 0 20px 40px rgba(212, 175, 55, 0.2);
      border-color: var(--gold);
    }

    .product-badge {
      position: absolute;
      top: 15px;
      right: 15px;
      background: var(--gold);
      color: var(--black);
      padding: 0.3rem 1rem;
      border-radius: 20px;
      font-size: 0.8rem;
      font-weight: 600;
      z-index: 2;
      letter-spacing: 0.5px;
    }

    .product-image-container {
      height: 320px;
      position: relative;
      overflow: hidden;
    }

    .product-image {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 5s cubic-bezier(0.25, 0.46, 0.45, 0.94);
    }

    .product-card:hover .product-image {
      transform: scale(1.05);
    }

    .product-actions {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      display: flex;
      justify-content: center;
      padding: 1rem;
      background: linear-gradient(to top, rgba(0,0,0,0.8), transparent);
      transform: translateY(100%);
      transition: var(--transition);
      z-index: 2;
    }

    .product-card:hover .product-actions {
      transform: translateY(0);
    }

    .action-btn {
      width: 42px;
      height: 42px;
      border-radius: 50%;
      background: rgba(212, 175, 55, 0.2);
      backdrop-filter: blur(5px);
      color: var(--gold);
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 0.5rem;
      transition: var(--transition);
      border: none;
      cursor: pointer;
      font-size: 1rem;
    }

    .action-btn:hover {
      background: var(--gold);
      color: var(--black);
      transform: translateY(-5px);
    }

    .product-info {
      padding: 1.8rem;
    }

    .product-title {
      font-family: 'Cormorant Garamond', serif;
      font-size: 1.5rem;
      color: var(--light-gray);
      margin-bottom: 1rem;
      font-weight: 600;
      letter-spacing: 0.3px;
    }

    .product-price {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }

    .current-price {
      font-family: 'Cormorant Garamond', serif;
      font-size: 1.4rem;
      color: var(--gold);
      font-weight: 700;
    }

    .original-price {
      font-size: 1rem;
      color: var(--light-gray);
      text-decoration: line-through;
      opacity: 0.7;
    }

    .nepali-price {
      font-size: 0.9rem;
      color: var(--gold-light);
      margin-top: 0.3rem;
      font-style: italic;
    }

    .add-to-cart {
      width: 100%;
      background: rgba(212, 175, 55, 0.1);
      color: var(--gold);
      border: 1px solid var(--gold);
      padding: 0.9rem;
      margin-top: 1.5rem;
      border-radius: 4px;
      font-family: 'Cormorant Garamond', serif;
      font-weight: 600;
      cursor: pointer;
      transition: var(--transition);
      font-size: 1rem;
      letter-spacing: 0.5px;
    }

    .add-to-cart:hover {
      background: var(--gold);
      color: var(--black);
      box-shadow: 0 5px 15px rgba(212, 175, 55, 0.3);
    }

    /* ===== PREMIUM ENHANCEMENTS ===== */
    .product-card::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 1px;
      background: linear-gradient(90deg, transparent, var(--gold), transparent);
      z-index: 1;
    }

    .product-card::after {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: linear-gradient(135deg, rgba(212, 175, 55, 0.03) 0%, transparent 50%, rgba(212, 175, 55, 0.03) 100%);
      pointer-events: none;
      z-index: 1;
    }

    .product-image-container::after {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: linear-gradient(to bottom, rgba(10, 10, 10, 0.1) 0%, rgba(10, 10, 10, 0.5) 100%);
      z-index: 1;
    }

    .no-products {
      text-align: center;
      padding: 4rem 0;
      font-family: 'Cormorant Garamond', serif;
      font-size: 1.5rem;
      color: var(--gold-light);
      grid-column: 1 / -1;
    }

    /* ===== PAGINATION ===== */
    .pagination {
      display: flex;
      justify-content: center;
      margin-top: 3rem;
      gap: 0.5rem;
    }

    .pagination a {
      color: var(--gold);
      text-decoration: none;
      padding: 0.5rem 1rem;
      border: 1px solid rgba(212, 175, 55, 0.3);
      border-radius: 4px;
      transition: var(--transition);
    }

    .pagination a:hover {
      background: rgba(212, 175, 55, 0.1);
    }

    .pagination a.active {
      background: var(--gold);
      color: var(--black);
      font-weight: 600;
    }

    /* ===== RESPONSIVE DESIGN ===== */
    @media (max-width: 1200px) {
      .shop-container {
        grid-template-columns: 250px 1fr;
        gap: 3rem;
      }
      
      .products-grid {
        grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
      }
    }

    @media (max-width: 992px) {
      .shop-container {
        grid-template-columns: 1fr;
      }
      
      .shop-sidebar {
        position: static;
      }
      
      .shop-toolbar {
        flex-direction: column;
        align-items: flex-start;
        gap: 1.5rem;
      }
    }

    @media (max-width: 768px) {
      .shop-hero {
        height: 60vh;
        min-height: 400px;
      }
      
      .shop-hero h1 {
        font-size: 2.8rem;
      }
      
      .product-image-container {
        height: 280px;
      }
      
      .products-grid {
        grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
        gap: 1.5rem;
      }
    }

    @media (max-width: 576px) {
      .shop-hero {
        height: 50vh;
        min-height: 350px;
      }
      
      .shop-hero h1 {
        font-size: 2.2rem;
      }
      
      .shop-container {
        padding: 0 20px;
      }
      
      .products-grid {
        grid-template-columns: 1fr;
      }
    }
  </style>
</head>
<body>
  <!-- Luxury Hero Section -->
  <section class="shop-hero">
    <img src="shop1.png" alt="Premium Nepali Wellness Products" class="shop-hero-bg">
    <div class="shop-hero-overlay"></div>
    
    <div class="shop-hero-content">
      <div class="breadcrumb">
        <a href="index.html">Home</a>
        <span class="divider">/</span>
        <span class="current">Shop</span>
      </div>
      <h1>Premium Nepali Wellness Collection</h1>
      <p>Discover authentic Himalayan remedies crafted with ancient wisdom and modern purity</p>
    </div>
  </section>

  <!-- Shop Content -->
  <div class="shop-container">
    <!-- Filters Sidebar -->
    <aside class="shop-sidebar">
      <form method="GET" action="">
        <div class="filter-group">
          <h3 class="filter-title">Categories</h3>
          <ul class="filter-options">
            <li class="filter-option">
              <input type="radio" name="category" id="cat-all" value="" <?= empty($selectedCategory) ? 'checked' : '' ?>>
              <label for="cat-all">
                <span class="custom-checkbox"></span>
                <span>All Categories</span>
              </label>
            </li>
            <?php foreach ($categories as $cat): ?>
              <li class="filter-option">
                <input type="radio" name="category" id="cat-<?= htmlspecialchars($cat) ?>" value="<?= htmlspecialchars($cat) ?>" <?= $selectedCategory === $cat ? 'checked' : '' ?>>
                <label for="cat-<?= htmlspecialchars($cat) ?>">
                  <span class="custom-checkbox"></span>
                  <span><?= htmlspecialchars(ucfirst($cat)) ?></span>
                </label>
              </li>
            <?php endforeach; ?>
          </ul>
        </div>
        
        <div class="filter-group">
          <h3 class="filter-title">Price Range (NPR)</h3>
          <div class="price-range-container">
            <div class="price-range">
              <div class="progress" id="price-progress"></div>
            </div>
            <div class="range-input">
              <input type="range" class="range-min" min="0" max="50000" value="<?= $minPrice ?>" step="100">
              <input type="range" class="range-max" min="0" max="50000" value="<?= $maxPrice ?>" step="100">
            </div>
            <div class="price-input">
              <div class="field">
                <span>रु</span>
                <input type="number" name="min_price" class="input-min" value="<?= $minPrice ?>" min="0" max="50000">
              </div>
              <div class="field">
                <span>रु</span>
                <input type="number" name="max_price" class="input-max" value="<?= $maxPrice ?>" min="0" max="50000">
              </div>
            </div>
          </div>
        </div>
        
        <button type="submit" class="filter-button">Apply Filters</button>
        <a href="?" class="reset-filters" style="display: block; text-align: center; margin-top: 1rem; color: var(--gold-light);">Reset All Filters</a>
        
        <!-- Keep existing pagination and sorting in URL -->
        <?php if (isset($_GET['page'])): ?>
          <input type="hidden" name="page" value="<?= htmlspecialchars($_GET['page']) ?>">
        <?php endif; ?>
        <?php if (isset($_GET['sort'])): ?>
          <input type="hidden" name="sort" value="<?= htmlspecialchars($_GET['sort']) ?>">
        <?php endif; ?>
      </form>
    </aside>
    
    <!-- Products Grid -->
    <main class="shop-main">
      <div class="shop-toolbar">
        <div class="results-count">Showing <span id="visible-count"><?= $result->num_rows ?></span> of <span id="total-count"><?= $totalProducts ?></span> products</div>
        <select name="sort" class="sort-select" onchange="this.form.submit()">
          <option value="">Sort by: Default</option>
          <option value="price_asc" <?= $sortBy === 'price_asc' ? 'selected' : '' ?>>Price: Low to High</option>
          <option value="price_desc" <?= $sortBy === 'price_desc' ? 'selected' : '' ?>>Price: High to Low</option>
          <option value="name_asc" <?= $sortBy === 'name_asc' ? 'selected' : '' ?>>Name: A-Z</option>
          <option value="name_desc" <?= $sortBy === 'name_desc' ? 'selected' : '' ?>>Name: Z-A</option>
          <option value="newest" <?= $sortBy === 'newest' ? 'selected' : '' ?>>Newest</option>
        </select>
      </div>
      
      <div class="products-grid">
        <?php if ($result->num_rows > 0): ?>
          <?php while($row = $result->fetch_assoc()): ?>
            <?php
            // Calculate USD price (assuming 1 USD = 120 NPR)
            $usdPrice = number_format($row["price"] / 120, 2);
            
            // Check if product has discount
            $originalPriceHTML = '';
            if (isset($row[""]) && $row[""] > $row["price"]) {
                $originalPriceHTML = '<span class="original-price">रु ' . number_format($row[""]) . '</span>';
            }
            
            // Check if product has badge
            $badgeHTML = '';
            if (isset($row["badge"]) && !empty($row["badge"])) {
                $badgeHTML = '<span class="product-badge">' . htmlspecialchars($row["badge"]) . '</span>';
            }
            
            // Handle image path with error checking
            $imagePath = "uploads/" . $row['image'];
            if (!file_exists($imagePath)) {
                $imagePath = "placeholder.jpg"; // Fallback image
            }
            ?>
            
            <div class="product-card">
              <?= $badgeHTML ?>
              <div class="product-image-container">
                <img src="<?php echo $imagePath; ?>" alt="<?php echo htmlspecialchars($row['name']); ?>" style="width:100%; height:200px; object-fit:cover;">
                <div class="product-actions">
                  <button class="action-btn"><i class="fas fa-heart"></i></button>
                  <button class="action-btn"><i class="fas fa-eye"></i></button>
                  <button class="action-btn"><i class="fas fa-shopping-cart"></i></button>
                </div>
              </div>
              <div class="product-info">
                <h3 class="product-title"><?= htmlspecialchars($row["name"]) ?></h3>
                <div class="product-price">
                  <span class="current-price">रु <?= number_format($row["price"]) ?></span>
                  <?= $originalPriceHTML ?>
                </div>
                <div class="nepali-price">(Approx. $<?= $usdPrice ?>)</div>
                <button class="add-to-cart">Add to Cart</button>
              </div>
            </div>
          <?php endwhile; ?>
        <?php else: ?>
          <p class="no-products">No products found matching your filters.</p>
        <?php endif; ?>
      </div>
      
      <!-- Pagination -->
      <?php if ($totalPages > 1): ?>
        <div class="pagination">
          <?php if ($page > 1): ?>
            <a href="?<?= http_build_query(array_merge($_GET, ['page' => $page-1])) ?>">Previous</a>
          <?php endif; ?>
          
          <?php for ($i = 1; $i <= $totalPages; $i++): ?>
            <a href="?<?= http_build_query(array_merge($_GET, ['page' => $i])) ?>" <?= $i == $page ? 'class="active"' : '' ?>><?= $i ?></a>
          <?php endfor; ?>
          
          <?php if ($page < $totalPages): ?>
            <a href="?<?= http_build_query(array_merge($_GET, ['page' => $page+1])) ?>">Next</a>
          <?php endif; ?>
        </div>
      <?php endif; ?>
    </main>
  </div>

  <!-- JavaScript -->
  <script>
    // Mobile Menu Toggle
    const mobileToggle = document.querySelector('.mobile-toggle');
    const mobileMenu = document.querySelector('.mobile-menu');
    const closeMenu = document.querySelector('.close-menu');

    if (mobileToggle) {
      mobileToggle.addEventListener('click', () => {
        mobileMenu.classList.add('active');
        document.body.style.overflow = 'hidden';
      });
    }

    if (closeMenu) {
      closeMenu.addEventListener('click', () => {
        mobileMenu.classList.remove('active');
        document.body.style.overflow = '';
      });
    }

    // Add background to header on scroll
    window.addEventListener('scroll', () => {
      const header = document.querySelector('.luxury-header');
      if (header) {
        if (window.scrollY > 50) {
          header.classList.add('scrolled');
        } else {
          header.classList.remove('scrolled');
        }
      }
      
      // Back to top button visibility
      const backToTopButton = document.querySelector('.back-to-top');
      if (backToTopButton) {
        if (window.pageYOffset > 300) {
          backToTopButton.classList.add('visible');
        } else {
          backToTopButton.classList.remove('visible');
        }
      }
    });

    // Initialize with scrolled state if page is not at top
    if (window.scrollY > 50) {
      const header = document.querySelector('.luxury-header');
      if (header) header.classList.add('scrolled');
    }

    // Product card hover enhancements
    const productCards = document.querySelectorAll('.product-card');
    
    productCards.forEach(card => {
      card.addEventListener('mouseenter', () => {
        card.style.transform = 'translateY(-10px)';
        card.style.boxShadow = '0 20px 40px rgba(212, 175, 55, 0.2)';
      });
      
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
        card.style.boxShadow = '';
      });
    });

    // Add to cart functionality
    const addToCartButtons = document.querySelectorAll('.add-to-cart');
    
    addToCartButtons.forEach(button => {
      button.addEventListener('click', (e) => {
        e.preventDefault();
        const productCard = button.closest('.product-card');
        const productName = productCard.querySelector('.product-title').textContent;
        const productPrice = productCard.querySelector('.current-price').textContent;
        
        // Show added to cart feedback
        button.innerHTML = '<i class="fas fa-check"></i> Added';
        button.style.backgroundColor = 'var(--gold)';
        button.style.color = 'var(--black)';
        
        // Reset after 2 seconds
        setTimeout(() => {
          button.innerHTML = 'Add to Cart';
          button.style.backgroundColor = '';
          button.style.color = '';
        }, 2000);
        
        // Here you would typically send an AJAX request to add to cart
        console.log(`Added ${productName} (${productPrice}) to cart`);
      });
    });

    // Initialize AOS animations
    if (typeof AOS !== 'undefined') {
      AOS.init({
        duration: 800,
        easing: 'ease-in-out',
        once: true
      });
    }

    // GSAP animations for hero elements
    gsap.from('.shop-hero-content > *', {
      duration: 1,
      y: 50,
      opacity: 0,
      stagger: 0.2,
      ease: 'power3.out'
    });

    // Enhanced Price Range Slider
    const rangeInput = document.querySelectorAll(".range-input input"),
          priceInput = document.querySelectorAll(".price-input input"),
          progress = document.querySelector(".price-range .progress");
    
    let priceGap = 5000; // Increased gap for higher price range

    // Set initial progress
    const minVal = parseInt(rangeInput[0].value),
          maxVal = parseInt(rangeInput[1].value);
    
    progress.style.left = (minVal / rangeInput[0].max) * 100 + "%";
    progress.style.right = 100 - (maxVal / rangeInput[1].max) * 100 + "%";

    rangeInput.forEach(input => {
      input.addEventListener("input", e => {
        let minVal = parseInt(rangeInput[0].value),
            maxVal = parseInt(rangeInput[1].value);
        
        if (maxVal - minVal < priceGap) {
          if (e.target.className === "range-min") {
            rangeInput[0].value = maxVal - priceGap;
          } else {
            rangeInput[1].value = minVal + priceGap;
          }
        } else {
          priceInput[0].value = minVal;
          priceInput[1].value = maxVal;
          progress.style.left = (minVal / rangeInput[0].max) * 100 + "%";
          progress.style.right = 100 - (maxVal / rangeInput[1].max) * 100 + "%";
        }
      });
    });

    priceInput.forEach(input => {
      input.addEventListener("input", e => {
        let minVal = parseInt(priceInput[0].value),
            maxVal = parseInt(priceInput[1].value);
        
        if (maxVal - minVal >= priceGap && maxVal <= rangeInput[1].max && minVal >= 0) {
          if (e.target.className === "input-min") {
            rangeInput[0].value = minVal;
            progress.style.left = (minVal / rangeInput[0].max) * 100 + "%";
          } else {
            rangeInput[1].value = maxVal;
            progress.style.right = 100 - (maxVal / rangeInput[1].max) * 100 + "%";
          }
        }
      });
    });

    // Update visible count based on filters
    function updateVisibleCount() {
      const visibleProducts = document.querySelectorAll('.product-card').length;
      document.getElementById('visible-count').textContent = visibleProducts;
    }

    // Run on page load
    updateVisibleCount();
  </script>
</body>
</html>

<?php 
$stmt->close();
$conn->close();
include 'footer.php';
?>