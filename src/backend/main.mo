import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Map "mo:core/Map";
import Text "mo:core/Text";
import Int "mo:core/Int";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import ExternalBlob "blob-storage/Storage";
import MixinStorage "blob-storage/Mixin";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  include MixinStorage();

  // User Types and Comparison
  public type UserRole = {
    #seller;
    #buyer;
  };

  public type UserProfile = {
    name : Text;
    role : UserRole;
    shopName : ?Text;
    location : ?Text;
    phone : ?Text;
  };

  // Product Types and Comparison
  public type ProductCategory = {
    #fruits;
    #vegetables;
    #fish;
    #meat;
    #gas;
    #other;
  };

  public type Product = {
    id : Text;
    name : Text;
    category : ProductCategory;
    price : Text;
    photo : ExternalBlob.ExternalBlob;
    shopLocation : Text;
    sellerPhone : Text;
    sellerName : Text;
    sellerId : Principal;
  };

  module Product {
    public func compare(product1 : Product, product2 : Product) : Order.Order {
      Text.compare(product1.id, product2.id);
    };

    public func compareByName(product1 : Product, product2 : Product) : Order.Order {
      Text.compare(product1.name, product2.name);
    };
  };

  // State Initialization
  var productIdCounter : Int = 0;
  let products = Map.empty<Text, Product>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User Profile Operations (Required by frontend)
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Helper function to check if caller is a seller
  func isCallerSeller(caller : Principal) : Bool {
    switch (userProfiles.get(caller)) {
      case (null) { false };
      case (?profile) {
        switch (profile.role) {
          case (#seller) { true };
          case (#buyer) { false };
        };
      };
    };
  };

  func getNextAvailableId() : Text {
    let id = productIdCounter + 1;
    let idText = id.toText();
    productIdCounter := id;
    idText;
  };

  // Product Operations

  public shared ({ caller }) func createProduct(name : Text, category : ProductCategory, price : Text, photo : ExternalBlob.ExternalBlob, shopLocation : Text, sellerPhone : Text, sellerName : Text) : async Text {
    // Must be authenticated user
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can create products");
    };

    // Must be a seller
    if (not isCallerSeller(caller)) {
      Runtime.trap("Unauthorized: Only sellers can create products");
    };

    let productId = getNextAvailableId();
    let product : Product = {
      id = productId;
      name;
      category;
      price;
      photo;
      shopLocation;
      sellerPhone;
      sellerName;
      sellerId = caller;
    };

    products.add(productId, product);
    productId;
  };

  public query ({ caller }) func getAllProducts() : async [Product] {
    // Public query - anyone can view products (including guests)
    products.values().toArray().sort();
  };

  public query ({ caller }) func getProductsByCategory(category : ProductCategory) : async [Product] {
    // Public query - anyone can view products (including guests)
    products.values().toArray().filter(
      func(product) {
        product.category == category;
      }
    );
  };

  public query ({ caller }) func searchProductsByName(keyword : Text) : async [Product] {
    // Public query - anyone can search products (including guests)
    products.values().toArray().filter(
      func(product) {
        product.name.contains(#text keyword);
      }
    );
  };

  public shared ({ caller }) func updateProduct(productId : Text, name : Text, category : ProductCategory, price : Text, photo : ExternalBlob.ExternalBlob, shopLocation : Text, sellerPhone : Text, sellerName : Text) : async () {
    // Must be authenticated user
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can update products");
    };

    // Must be a seller
    if (not isCallerSeller(caller)) {
      Runtime.trap("Unauthorized: Only sellers can update products");
    };

    switch (products.get(productId)) {
      case (null) { Runtime.trap("Product not found") };
      case (?existingProduct) {
        // Verify ownership: only the seller who created the product can update it
        if (existingProduct.sellerId != caller) {
          Runtime.trap("Unauthorized: You can only update your own products");
        };

        let updatedProduct : Product = {
          id = productId;
          name;
          category;
          price;
          photo;
          shopLocation;
          sellerPhone;
          sellerName;
          sellerId = caller;
        };
        products.add(productId, updatedProduct);
      };
    };
  };

  public shared ({ caller }) func deleteProduct(productId : Text) : async () {
    // Must be authenticated user
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can delete products");
    };

    // Must be a seller
    if (not isCallerSeller(caller)) {
      Runtime.trap("Unauthorized: Only sellers can delete products");
    };

    switch (products.get(productId)) {
      case (null) { Runtime.trap("Product not found") };
      case (?existingProduct) {
        // Verify ownership: only the seller who created the product can delete it
        if (existingProduct.sellerId != caller) {
          Runtime.trap("Unauthorized: You can only delete your own products");
        };
        products.remove(productId);
      };
    };
  };

  // Sample Data Initialization - Admin only
  public shared ({ caller }) func initializeSampleData() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can initialize sample data");
    };

    let fr1 : Product = {
      id = "1";
      name = "Apples";
      category = #fruits;
      price = "Rs. 200/kg";
      photo = "sample_photo_1";
      shopLocation = "Kathmandu";
      sellerPhone = "9876543210";
      sellerName = "Raju";
      sellerId = caller;
    };

    let ve1 : Product = {
      id = "2";
      name = "Carrots";
      category = #vegetables;
      price = "Rs. 80/kg";
      photo = "sample_photo_2";
      shopLocation = "Lalitpur";
      sellerPhone = "9123456780";
      sellerName = "Sita";
      sellerId = caller;
    };

    products.add("1", fr1);
    products.add("2", ve1);
  };
};
