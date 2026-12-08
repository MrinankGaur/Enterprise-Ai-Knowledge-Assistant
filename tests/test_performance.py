
import time

from app.rag.vector_store import get_vector_store


def test_vector_store_caching():

    start = time.perf_counter()

    print("\nFirst initialization:")
    store1 = get_vector_store()

    first_time = time.perf_counter() - start

    print(f"First call: {first_time:.2f}s")

    start = time.perf_counter()

    print("\nSecond initialization:")
    store2 = get_vector_store()

    second_time = time.perf_counter() - start

    print(f"Second call: {second_time:.4f}s")

    print("\nSame instance:", store1 is store2)


if __name__ == "__main__":
    test_vector_store_caching()
