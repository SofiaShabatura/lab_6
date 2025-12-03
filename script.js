// [
//  { id: 1, name, shortDescription, ... },
//  ...
// ]
let cart = JSON.parse(localStorage.getItem('cart')) || []

const addCart = (item) => {
    const cartCounter = document.querySelector('#cart-counter')
    const existedItem = cart.find(el => el.id == item.id)
    if (existedItem) {
        existedItem.count += 1
    } else {
        cart.push({ ...item, count: 1 });
    }
    cartCounter.classList.remove('hide')

    const sum = cart.reduce((acc, cur) => acc + cur.count, 0)
    cartCounter.textContent = sum > 9 ? "+9" : sum

    saveCart()
}

// Зберігаємо корзину в localStorage
const saveCart = () => {
    localStorage.setItem('cart', JSON.stringify(cart))
}

// Створення товару
const createItem = (item) => {
    const div = document.createElement('div')
    div.classList.add('item');
    div.setAttribute('item-id', item.id)

    const image = document.createElement('div')
    image.classList.add('item-image')
    image.style = `--bgURL:url(${item.imageUrl})`

    const title = document.createElement('div')
    title.classList.add('item-title')
    title.textContent = item.name

    const description = document.createElement('div')
    description.classList.add('item-short-description')
    description.textContent = item.shortDescription

    const bottom = document.createElement('div')
    bottom.classList.add('item-bottom')

    const rating = document.createElement('div')
    rating.classList.add('item-rating')
    rating.textContent = `Rating: ${item.rating}`

    const availableCount = document.createElement('div')
    availableCount.classList.add('item-available-count')
    availableCount.textContent = `Count: ${item.availableCount}`

    const price = document.createElement('div')
    price.classList.add('item-price')
    price.textContent = `${item.price} ${item.currency}`

    const add = document.createElement('div')
    add.classList.add('item-add')
    add.textContent = `Add to cart`
    add.addEventListener('click', () => {
        if (item.availableCount == 0) return;

        addCart(item)
        item.availableCount -= 1
        availableCount.textContent = `Count: ${item.availableCount}`

        if (item.availableCount == 0) add.classList.add('disabled')
    })

    bottom.append(rating, availableCount, price, add)
    div.append(image, title, description, bottom)
    return div
}

//  Категорії 
const setCategoryValues = (data) => {
    const allCategories = data.map(el => el.category)
    const uniqueCategories = [...new Set(allCategories)]

    const categoryNode = document.querySelector('.category select')
    uniqueCategories.forEach(category => {
        const option = document.createElement('option')
        option.textContent = category
        option.value = category
        categoryNode.appendChild(option)
    })
}

//  Додаткові функції 
const setExtraFunctions = (data) => {
    const allExtraFunctions = data.flatMap(el => el.extraFunctions)
    const uniqueExtraFunctions = [...new Set(allExtraFunctions)]
    const container = document.querySelector('.extra-functions-container')

    uniqueExtraFunctions.forEach(extra => {
        const label = document.createElement('label')
        const span = document.createElement('span')
        span.textContent = extra

        const input = document.createElement('input')
        input.type = 'checkbox'
        input.setAttribute('data', extra)

        label.append(input, span)
        container.appendChild(label)
    })
}

//  Вибрані додаткові функції 
const getAllSelectedExtraFunctions = () => {
    const selectedCheckbox = document.querySelectorAll(
        '.extra-functions-container input[type="checkbox"]:checked'
    )
    return Array.from(selectedCheckbox).map(ch => ch.getAttribute('data'))
}

//  Фільтрація 
const filterItems = (data) => {
    const searchText = document.querySelector('#search-input').value.trim().toLowerCase()
    const priceMin = parseInt(document.querySelector('#price-min').value) || 0
    const priceMax = parseInt(document.querySelector('#price-max').value) || Infinity
    const category = document.querySelector('.category select').value
    const rating = parseInt(document.querySelector('input[name="rating-selector"]:checked')?.value) || 0
    const extraFunctions = getAllSelectedExtraFunctions()

    data.forEach(el => {
        const item = document.querySelector(`.item[item-id="${el.id}"]`)
        let visible = true

        if (searchText && !el.name.toLowerCase().includes(searchText) && !el.shortDescription.toLowerCase().includes(searchText)) visible = false
        if (el.price < priceMin || el.price > priceMax) visible = false
        if (category !== 'all' && el.category !== category) visible = false
        if (rating && el.rating < rating) visible = false
        if (extraFunctions.length && !extraFunctions.every(extra => el.extraFunctions.includes(extra))) visible = false

        if (visible) item.classList.remove('hide')
        else item.classList.add('hide')
    })
}

//  Кошик 
const createViewItem = (item, data) => {
    const cartViewItem = document.createElement('div')
    cartViewItem.classList.add('cart-view-item')

    const cartViewItemImage = document.createElement('div')
    cartViewItemImage.classList.add('image')
    cartViewItemImage.style = `--bgImg: url('${item.imageUrl}')`

    const cartViewItemName = document.createElement('div')
    cartViewItemName.classList.add('name')
    cartViewItemName.textContent = item.name

    const cartViewItemPrice = document.createElement('div')
    cartViewItemPrice.classList.add('price')
    cartViewItemPrice.textContent = item.price

    const cartViewItemCount = document.createElement('div')
    cartViewItemCount.classList.add('count')

    const cartViewItemCountDec = document.createElement('div')
    cartViewItemCountDec.classList.add('decrease-count')
    cartViewItemCountDec.textContent = "-"

    const cartViewItemCountValue = document.createElement('div')
    cartViewItemCountValue.classList.add('count-value')
    cartViewItemCountValue.textContent = item.count

    const cartViewItemCountInc = document.createElement('div')
    cartViewItemCountInc.classList.add('increase-count')
    cartViewItemCountInc.textContent = "+"

    cartViewItemCount.append(cartViewItemCountDec, cartViewItemCountValue, cartViewItemCountInc)

    const cartViewItemTotalItemPrice = document.createElement('div')
    cartViewItemTotalItemPrice.classList.add('total-item-price')
    cartViewItemTotalItemPrice.textContent = (item.count * item.price).toFixed(2)

    const cartViewItemRemoveItem = document.createElement('div')
    cartViewItemRemoveItem.classList.add('remove-item')
    const cartViewItemRemoveItemImg = document.createElement('img')
    cartViewItemRemoveItemImg.src = "./imgs/delete.png"
    cartViewItemRemoveItemImg.addEventListener('click', () => {
        const index = cart.findIndex(el => el.id === item.id)
        cart.splice(index, 1)
        saveCart()
        const renderItem = data.find(el => el.id === item.id)
        renderItem.availableCount += item.count
        document.querySelector(`.item[item-id="${item.id}"] .item-available-count`).textContent = `Count: ${renderItem.availableCount}`
        cartViewItem.remove()
        setTotalPrice()
        updateCartCounter()
    })
    cartViewItemRemoveItem.appendChild(cartViewItemRemoveItemImg)

    // Збільшення/зменшення
    cartViewItemCountInc.addEventListener('click', () => {
        const itemData = data.find(el => el.id === item.id)
        if (itemData.availableCount === 0) return
        item.count += 1
        itemData.availableCount -= 1
        cartViewItemCountValue.textContent = item.count
        cartViewItemTotalItemPrice.textContent = (item.count * item.price).toFixed(2)
        document.querySelector(`.item[item-id="${item.id}"] .item-available-count`).textContent = `Count: ${itemData.availableCount}`
        saveCart()
        setTotalPrice()
        updateCartCounter()
    })

    cartViewItemCountDec.addEventListener('click', () => {
        if (item.count === 1) return
        item.count -= 1
        const itemData = data.find(el => el.id === item.id)
        itemData.availableCount += 1
        cartViewItemCountValue.textContent = item.count
        cartViewItemTotalItemPrice.textContent = (item.count * item.price).toFixed(2)
        document.querySelector(`.item[item-id="${item.id}"] .item-available-count`).textContent = `Count: ${itemData.availableCount}`
        saveCart()
        setTotalPrice()
        updateCartCounter()
    })

    cartViewItem.append(
        cartViewItemImage,
        cartViewItemName,
        cartViewItemPrice,
        cartViewItemCount,
        cartViewItemTotalItemPrice,
        cartViewItemRemoveItem
    )
    return cartViewItem
}

// Загальна ціна
const setTotalPrice = () => {
    let totalPrice = cart.reduce((acc, el) => acc + el.count * el.price, 0)
    document.querySelector('#total-price-value').textContent = totalPrice.toFixed(2)
}

//  Оновлення лічильника корзини 
//  ✔ ЄДИНА ЗМІНА! додано remove('hide') коли корзина не порожня
const updateCartCounter = () => {
    const cartCounter = document.querySelector('#cart-counter')

    if (cart.length === 0) {
        cartCounter.classList.add('hide')
    } else {
        cartCounter.classList.remove('hide')   // ← ДОДАНО!
        const sum = cart.reduce((acc, el) => acc + el.count, 0)
        cartCounter.textContent = sum > 9 ? "+9" : sum
    }
}

// Налаштування фільтрів 
const setupFilters = (data) => {
    document.querySelectorAll('#search-input, #price-min, #price-max').forEach(el => {
        el.addEventListener('input', () => filterItems(data))
    })

    document.querySelector('.category select').addEventListener('change', () => filterItems(data))

    document.querySelectorAll('input[name="rating-selector"]').forEach(el => {
        el.addEventListener('change', () => filterItems(data))
    })

    document.querySelectorAll('.extra-functions-container input[type="checkbox"]').forEach(el => {
        el.addEventListener('change', () => filterItems(data))
    })
}

// DOMContentLoaded 
document.addEventListener('DOMContentLoaded', async () => {
    const response = await fetch('./electronic_items_dataset.json')
    const data = await response.json()
    const items = document.querySelector('.items')
    data.forEach(el => items.appendChild(createItem(el)))

    setCategoryValues(data)
    setExtraFunctions(data)
    setupFilters(data)

    // Відновлюємо корзину з localStorage
    const cartViewWrapper = document.querySelector('.cart-view-wrapper')
    const cartViewList = document.querySelector('.cart-view-list')
    const closeCart = () => cartViewWrapper.classList.add('hide')
    const openCart = () => cartViewWrapper.classList.remove('hide')

    const cartButton = document.querySelector('.cart > div')
    cartButton.addEventListener('click', () => {
        cartViewList.innerHTML = ''
        cart.forEach(item => cartViewList.appendChild(createViewItem(item, data)))
        setTotalPrice()
        openCart()
    })

    document.querySelector('.blur').addEventListener('click', closeCart)
    document.querySelector('#cart-view-close').addEventListener('click', closeCart)

    // Оновлюємо доступні товари після відновлення корзини
    cart.forEach(c => {
        const itemData = data.find(el => el.id === c.id)
        if (itemData) itemData.availableCount -= c.count
        const itemEl = document.querySelector(`.item[item-id="${c.id}"] .item-available-count`)
        if (itemEl) itemEl.textContent = `Count: ${itemData.availableCount}`
    })

    updateCartCounter()
    document.querySelector('.loader').classList.add('hide')
})
