
from app.services.document_manager import calculate_file_hash


def test_file_hash():
    file_path = "data/uploads/mrinank_copy.txt"
    

    file_hash = calculate_file_hash(file_path)

    print("\nSHA-256 hash:")
    print(file_hash)

    assert len(file_hash) == 64


if __name__ == "__main__":
    test_file_hash()
