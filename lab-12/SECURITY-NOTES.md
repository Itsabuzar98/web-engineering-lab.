# Security Notes - Lab 12

## 1. Why did a single quote break the unsafe search but not the safe one?

In the unsafe query, user input was directly inserted into the SQL statement. A single quote ended the SQL string and changed the query syntax, causing an error. In the safe query, parameterized SQL treats user input as data rather than SQL code.

## 2. Why is "remove the quotes" a poor fix?

Removing quotes is not a reliable security solution because attackers may use other SQL syntax or injection techniques. Parameterized queries are safer because they separate SQL code from user input.

## 3. What can the server reach that the attacker's browser cannot?

The server may access localhost services, private network addresses, internal APIs, and resources protected by a firewall. An external attacker's browser normally cannot access these internal resources directly.

## 4. Why use redirect: "manual" and exact hostname matching?

The manual redirect option prevents the server from automatically following redirects to potentially dangerous internal destinations. Exact hostname matching ensures that only trusted domains are accepted and blocks deceptive addresses such as example.com.evil.test.
