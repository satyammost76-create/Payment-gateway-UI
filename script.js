document.getElementById("payBtn").addEventListener("click", createOrder);

function createOrder() {

    const name = document.getElementById("name").value;
    const email = document.getElementById("email").value;
    const mobile = document.getElementById("mobile").value; // 🔥 MOBILE
    const course = document.getElementById("course").value;

    // ✅ VALIDATION
    if (!name || !email || !mobile || !course) {
        document.getElementById("msg").innerText = "Fill all fields ❌";
        return;
    }

    // ✅ DATA THAT GOES TO BACKEND
    const orderData = {
        name: name,
        email: email,
        mobile: mobile,      // 🔥 THIS FIXES NULL MOBILE
        course: course,
        amount: 500
    };

    document.getElementById("msg").innerText = "Creating order...";

    fetch("http://localhost:8080/api/payment/create-order", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(orderData)
    })
    .then(res => res.json())
    .then(order => {
        openRazorpay(order);
    })
    .catch(err => {
        console.error(err);
        document.getElementById("msg").innerText = "Order creation failed ❌";
    });
}

function openRazorpay(order) {

    var options = {
        key: "rzp_test_RvjHM8UAyGqGhX",   // 🔑 YOUR RAZORPAY KEY
        amount: order.amount * 100,
        currency: "INR",
        name: "CFC Academy",
        description: order.course,

        // ✅ VERY IMPORTANT
        order_id: order.razorpayOrderId,

        handler: function (response) {

            console.log("Payment ID:", response.razorpay_payment_id);
            console.log("Order ID:", response.razorpay_order_id);

            // ✅ UPDATE ORDER AFTER PAYMENT
            updateOrder(
                response.razorpay_order_id,
                response.razorpay_payment_id
            );
        },

        // ✅ PREFILL (Razorpay dashboard me bhi dikhega)
        prefill: {
            name: order.name,
            email: order.email,
            contact: order.mobile
        },

        theme: {
            color: "#0a58ca"
        }
    };

    var rzp = new Razorpay(options);
    rzp.open();
}

function updateOrder(orderId, paymentId) {

    fetch("http://localhost:8080/api/payment/update-order", {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            razorpayOrderId: orderId,
            razorpayPaymentId: paymentId
        })
    })
    .then(res => res.json())
    .then(data => {
        document.getElementById("msg").innerText =
            "Payment Successful ✔";
        console.log("Saved in DB:", data);
    })
    .catch(err => {
        console.error(err);
        document.getElementById("msg").innerText =
            "Payment update failed ❌";
    });
}

