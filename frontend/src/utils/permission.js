export function hasPermission(perms) {
    // 这里的变量名改成 flag，避免和函数名冲突
    let flag = false;
    let permission = localStorage.getItem('userAuth');
    
    // 加个判空，防止 permission 为 null 时报错
    if (permission) {
        let index = permission.indexOf(perms);
        if (index > 0 || index == 0) {
            flag = true;
        }
    }
    return flag;
}