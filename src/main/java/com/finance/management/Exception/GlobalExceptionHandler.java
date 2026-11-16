    package com.finance.management.Exception;

    import org.springframework.http.HttpStatus;
    import org.springframework.http.ResponseEntity;
    import org.springframework.web.bind.annotation.ExceptionHandler;
    import org.springframework.web.bind.annotation.RestControllerAdvice;


    //Hiểu đơn giản: báo cho Spring biết đây là class xử lý lỗi chung cho các REST Controller.
    //
    //Ví dụ, project có nhiều API:
    //- POST /api/transactions
    //- GET /api/transactions
    //- GET /api/transactions/{id}
    //Nếu nhiều API phát sinh exception, mình có thể xử lý tập trung tại đây
    //thay vì viết logic xử lý lỗi lặp lại trong từng Controller.
    @RestControllerAdvice
    public class GlobalExceptionHandler {

        //Phần này cho Spring biết:
        //Khi một Controller phát sinh ResourceNotFoundException mà chưa được xử lý ở nơi khác,
        //hãy dùng method này để xử lý.
        @ExceptionHandler(ResourceNotFoundException.class)
        public ResponseEntity<String> handleResourceNotFound(
                ResourceNotFoundException exception) {

            //ResponseEntity
            //Là đối tượng đại diện cho HTTP response. Mình có thể đặt status code, headers và body.
            //.status(HttpStatus.NOT_FOUND
            //Đặt HTTP status thành 404 Not Found..body(exception.getMessage())
            //Lấy message từ exception làm nội dung response.
            //Lưu ý: đây là body dạng text vì mình khai báo ResponseEntity<String>. Sau này mình
            // có thể thiết kế một JSON error response có các trường như status, message,
            // timestamp, nhưng V1 chưa cần phức tạp hóa.
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(exception.getMessage());
        }

        @ExceptionHandler(InvalidRequestException.class)
        public ResponseEntity<String> handleInvalidRequest(
                InvalidRequestException exception) {
            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(exception.getMessage());
        }


        @ExceptionHandler(ConflictException.class)
        public ResponseEntity<String> handleConflict(ConflictException exception) {
            return ResponseEntity
                    .status(HttpStatus.CONFLICT)
                    .body(exception.getMessage());
        }

    }













