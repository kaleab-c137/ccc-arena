SELECT tablename, policyname, cmd, roles, qual, with_check 
FROM pg_policies 
WHERE schemaname IN ('public', 'storage') 
ORDER BY schemaname, tablename, policyname;

