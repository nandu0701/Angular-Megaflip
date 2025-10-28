import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';

interface Product {
  id: number;
  name: string;
  price: number;
  image: string;
  category: string;
  description: string;
}

interface CartItem extends Product {
  quantity: number;
}

interface User {
  email: string;
  password: string;
  name: string;
}

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('megaflip');
  
  // State management
  currentView = signal<'home' | 'login' | 'signup' | 'cart'>('home');
  isLoggedIn = signal(false);
  currentUser = signal<User | null>(null);
  searchQuery = signal('');
  cartItems = signal<CartItem[]>([]);
  selectedCategory = signal('all');
  
  // Form data
  loginEmail = signal('');
  loginPassword = signal('');
  signupName = signal('');
  signupEmail = signal('');
  signupPassword = signal('');
  
  // Products data
  products = signal<Product[]>([
    {
      id: 1,
      name: 'Premium Wireless Headphones',
      price: 2999,
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop',
      category: 'Electronics',
      description: 'High-quality wireless headphones with noise cancellation'
    },
    {
      id: 2,
      name: 'Smart Watch Pro',
      price: 4499,
      image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop',
      category: 'Electronics',
      description: 'Advanced smartwatch with fitness tracking'
    },
    {
      id: 3,
      name: 'Designer Backpack',
      price: 1899,
      image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop',
      category: 'Fashion',
      description: 'Stylish and durable backpack for daily use'
    },
    {
      id: 4,
      name: 'Running Shoes',
      price: 3299,
      image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop',
      category: 'Sports',
      description: 'Comfortable running shoes with great support'
    },
    {
      id: 5,
      name: 'Laptop Stand',
      price: 899,
      image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400&h=400&fit=crop',
      category: 'Accessories',
      description: 'Ergonomic laptop stand for better posture'
    },
    {
      id: 6,
      name: 'Coffee Maker',
      price: 2499,
      image: 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=400&h=400&fit=crop',
      category: 'Home',
      description: 'Automatic coffee maker with timer'
    },
    {
      id: 7,
      name: 'Yoga Mat',
      price: 699,
      image: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=400&h=400&fit=crop',
      category: 'Sports',
      description: 'Non-slip yoga mat for all exercises'
    },
    {
      id: 8,
      name: 'Bluetooth Speaker',
      price: 1499,
      image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400&h=400&fit=crop',
      category: 'Electronics',
      description: 'Portable speaker with powerful sound'
    }
  ]);
  
  // Computed properties
  get filteredProducts() {
    const query = this.searchQuery().toLowerCase();
    const category = this.selectedCategory();
    
    return this.products().filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(query) || 
                          p.description.toLowerCase().includes(query);
      const matchesCategory = category === 'all' || p.category === category;
      return matchesSearch && matchesCategory;
    });
  }
  
  get cartTotal() {
    return this.cartItems().reduce((sum, item) => sum + (item.price * item.quantity), 0);
  }
  
  get cartCount() {
    return this.cartItems().reduce((sum, item) => sum + item.quantity, 0);
  }
  
  get categories() {
    const cats = new Set(this.products().map(p => p.category));
    return ['all', ...Array.from(cats)];
  }
  
  // Navigation
  navigateTo(view: 'home' | 'login' | 'signup' | 'cart') {
    this.currentView.set(view);
  }
  
  // Auth functions
  handleLogin() {
    if (this.loginEmail() && this.loginPassword()) {
      this.currentUser.set({
        email: this.loginEmail(),
        password: this.loginPassword(),
        name: this.loginEmail().split('@')[0]
      });
      this.isLoggedIn.set(true);
      this.currentView.set('home');
      this.loginEmail.set('');
      this.loginPassword.set('');
      alert('Login successful!');
    } else {
      alert('Please fill all fields');
    }
  }
  
  handleSignup() {
    if (this.signupName() && this.signupEmail() && this.signupPassword()) {
      this.currentUser.set({
        email: this.signupEmail(),
        password: this.signupPassword(),
        name: this.signupName()
      });
      this.isLoggedIn.set(true);
      this.currentView.set('home');
      this.signupName.set('');
      this.signupEmail.set('');
      this.signupPassword.set('');
      alert('Account created successfully!');
    } else {
      alert('Please fill all fields');
    }
  }
  
  handleLogout() {
    this.isLoggedIn.set(false);
    this.currentUser.set(null);
    this.cartItems.set([]);
    this.currentView.set('home');
  }
  
  // Cart functions
  addToCart(product: Product) {
    if (!this.isLoggedIn()) {
      alert('Please login to add items to cart');
      this.currentView.set('login');
      return;
    }
    
    const items = [...this.cartItems()];
    const existingItem = items.find(item => item.id === product.id);
    
    if (existingItem) {
      existingItem.quantity++;
    } else {
      items.push({ ...product, quantity: 1 });
    }
    
    this.cartItems.set(items);
    alert('Added to cart!');
  }
  
  updateQuantity(productId: number, change: number) {
    const items = [...this.cartItems()];
    const item = items.find(i => i.id === productId);
    
    if (item) {
      item.quantity += change;
      if (item.quantity <= 0) {
        this.cartItems.set(items.filter(i => i.id !== productId));
      } else {
        this.cartItems.set(items);
      }
    }
  }
  
  removeFromCart(productId: number) {
    this.cartItems.set(this.cartItems().filter(item => item.id !== productId));
  }
  
  buyNow(product: Product) {
    if (!this.isLoggedIn()) {
      alert('Please login to make a purchase');
      this.currentView.set('login');
      return;
    }
    alert(`Processing order for ${product.name} - ₹${product.price}`);
  }
  
  checkout() {
    if (this.cartItems().length === 0) {
      alert('Your cart is empty');
      return;
    }
    alert(`Order placed successfully! Total: ₹${this.cartTotal}`);
    this.cartItems.set([]);
    this.currentView.set('home');
  }
  
  // Search and filter
  handleSearch(event: Event) {
    const input = event.target as HTMLInputElement;
    this.searchQuery.set(input.value);
  }
  
  filterByCategory(category: string) {
    this.selectedCategory.set(category);
  }
}