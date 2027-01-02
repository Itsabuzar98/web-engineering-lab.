# Security Notes – Lab 11

### (a) What is the difference between authentication and authorisation?

Authentication verifies who a user is, usually through login credentials. Authorisation determines what an authenticated user is allowed to access or do.

### (b) Why must the role be checked inside the action as well as the page?

Protecting only the page is insufficient because a user may invoke a server action directly without visiting that page. Checking the role inside the action ensures that only authorised users can perform the operation.

### (c) Why is `{item.message}` safe but `dangerouslySetInnerHTML` not?

React escapes text rendered through `{item.message}`, so HTML tags are displayed as text rather than executed. `dangerouslySetInnerHTML` interprets the content as HTML, which can allow injected scripts or event handlers to execute.

### (d) If Trusted Types were enforced and not report-only, what would happen to the `innerHTML` line?

The browser would block assigning a normal string to `innerHTML` because it requires a TrustedHTML value. The assignment would fail unless the content was supplied through an appropriate Trusted Types policy.
