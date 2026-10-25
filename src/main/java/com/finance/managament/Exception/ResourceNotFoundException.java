package com.finance.managament.Exception;


public class ResourceNotFoundException extends RuntimeException {

    //extends RuntimeException: tạo exception riêng dựa trên exception có sẵn của Java.
    //super(message): truyền thông báo lỗi lên lớp cha để có thể lấy lại bằng getMessage().
    public ResourceNotFoundException(String message) {
        super(message);
    }

}
