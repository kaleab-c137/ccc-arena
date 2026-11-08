SELECT proname, prosrc FROM pg_proc WHERE proname IN ('handle_new_user', 'protect_profile_role_escalation', 'protect_payment_status_tampering');

