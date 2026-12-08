
export async function addAddress(text,userId){
    const response = await fetch('/api/addresses', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },  
        body: JSON.stringify({ userId, text })
    });

    return  await response.json();
}

export async function deleteAddress(id){
    const response = await fetch(`/api/addresses/${id}`, {
        method: 'DELETE'
    });
    const text = await response.text();
    const data = text ? JSON.parse(text) : {};
    return data;
}

export async function loginUser(email, password){
    const response = await fetch('/api/login', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
    });

    return await response.json();
}

export async function registerUser(email,password,name) {
    const response = await fetch('/api/register', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password,name })
    });

    return await response.json();
    
}
