const form = document.querySelector("form");
const titleInput = form.querySelector("#title");
const priceInput = form.querySelector("#price");
const discountInput = form.querySelector("#discount");
const categoryInput = form.querySelector("#category");
const imageInput = form.querySelector("#image");
const productsListContainer = document.querySelector(".products-list");

let currentEditId = null;

function createProductHTML(product) {
  const originalPrice = product.discountPercentage
    ? (product.price / (1 - product.discountPercentage / 100)).toFixed(2)
    : product.price;

  return `
        <div class="product-card" data-product-container-id="${product.id}" style="display: flex; align-items: center; justify-content: space-between; border: 1px solid #e5e7eb; border-radius: 8px; padding: 16px; margin-bottom: 16px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); font-family: sans-serif; background-color: #fff;">
            <div style="display: flex; align-items: center; gap: 20px;">
                <div style="width: 80px; height: 80px; background: #f3f4f6; border-radius: 8px; display: flex; align-items: center; justify-content: center; overflow: hidden;">
                    <img src="${product.thumbnail}" alt="${product.title}" style="max-width: 100%; max-height: 100%; object-fit: cover;">
                </div>
                <div>
                    <h3 style="margin: 0 0 6px 0; font-size: 18px; color: #1f2937;">${product.title}</h3>
                    <span style="background: #e5e7eb; color: #6b7280; padding: 4px 10px; border-radius: 12px; font-size: 13px; display: inline-block; margin-bottom: 8px;">${product.category}</span>
                    <div style="font-weight: bold; font-size: 16px; display: flex; align-items: center; gap: 8px;">
                        <span style="color: #16a34a;">$${product.price}</span>
                        <span style="color: #9ca3af; text-decoration: line-through; font-size: 14px;">$${originalPrice}</span>
                    </div>
                </div>
            </div>
            <div style="display: flex; gap: 10px;">
                <button class="edit-btn" data-product-id="${product.id}" style="background: #fbbf24; color: #000; border: none; padding: 8px 16px; border-radius: 4px; font-weight: 600; cursor: pointer; transition: 0.2s;">edit</button>
                <button class="delete-btn" data-product-id="${product.id}" style="background: #ef4444; color: #fff; border: none; padding: 8px 16px; border-radius: 4px; font-weight: 600; cursor: pointer; transition: 0.2s;">delete</button>
            </div>
        </div>
    `;
}

async function addNewProductAsync(productData) {
  try {
    const response = await fetch("https://dummyjson.com/products/add", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(productData),
    });

    if (!response.ok) {
      throw new Error("პროდუქტის დამატება ვერ მოხდა");
    }

    const data = await response.json();
    const productHTML = createProductHTML(data);
    productsListContainer.insertAdjacentHTML("beforeend", productHTML);
    productActions();
    form.reset();
    currentEditId = null;
  } catch (error) {
    console.log(error);
  }
}

async function deleteProduct(id) {
  try {
    const response = await fetch(`https://dummyjson.com/products/${id}`, {
      method: "DELETE",
    });

    if (response.ok) {
      const elementToRemove = document.querySelector(
        `[data-product-container-id="${id}"]`,
      );
      if (elementToRemove) {
        elementToRemove.remove();
      }
    }
  } catch (error) {
    console.log(error);
  }
}

async function getSingleProduct(id) {
  try {
    const response = await fetch(`https://dummyjson.com/products/${id}`);
    return await response.json();
  } catch (e) {
    console.log("Error - ", e);
  }
}

function fillEditForm(product) {
  titleInput.value = product.title;
  priceInput.value = product.price;
  discountInput.value = product.discountPercentage;
  categoryInput.value = product.category;
  imageInput.value = product.thumbnail;
  currentEditId = product.id;
}

async function updateProduct(id, updatedData) {
  try {
    const response = await fetch(`https://dummyjson.com/products/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(updatedData),
    });

    if (response.ok) {
      const data = await response.json();
      const container = document.querySelector(
        `[data-product-container-id="${id}"]`,
      );
      if (container) {
        container.outerHTML = createProductHTML(data);
        productActions();
      }
      form.reset();
      currentEditId = null;
    }
  } catch (error) {
    console.log(error);
  }
}

function productActions() {
  const editButtons = document.querySelectorAll(".edit-btn");
  const deleteButtons = document.querySelectorAll(".delete-btn");

  editButtons.forEach((btn) => {
    btn.onclick = async () => {
      const id = btn.dataset.productId;
      const data = await getSingleProduct(id);
      if (data) {
        fillEditForm(data);
      }
    };
  });

  deleteButtons.forEach((btn) => {
    btn.onclick = () => {
      const id = btn.dataset.productId;
      deleteProduct(id);
    };
  });
}

function renderProductsTable(products) {
  productsListContainer.innerHTML = products.map(createProductHTML).join("");
  productActions();
}

function getAllProducts() {
  fetch("https://dummyjson.com/products?limit=5")
    .then((response) => {
      if (!response.ok) {
        throw new Error("http error " + response.status);
      }
      return response.json();
    })
    .then((data) => {
      renderProductsTable(data.products);
    })
    .catch((error) => console.log(error));
}

getAllProducts();

form.addEventListener("submit", (e) => {
  e.preventDefault();

  const productData = {
    title: titleInput.value,
    price: priceInput.value,
    discountPercentage: discountInput.value,
    category: categoryInput.value,
    thumbnail: imageInput.value,
    rating: 5,
    stock: 10,
  };

  if (currentEditId) {
    updateProduct(currentEditId, productData);
  } else {
    addNewProductAsync(productData);
  }
});
